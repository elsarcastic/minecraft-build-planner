const providers={
  openai:{name:'OpenAI',url:'https://api.openai.com/v1/chat/completions'},
  gemini:{name:'Google Gemini',url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'},
  groq:{name:'Groq',url:'https://api.groq.com/openai/v1/chat/completions'},
  kafox:{name:'Kafox',url:'https://api.kafox.dev/v1/chat/completions'},
  openrouter:{name:'OpenRouter',url:'https://openrouter.ai/api/v1/chat/completions'}
};
const maxImageLength=1_400_000;
const maxTextLength=1_500_000;
function validMessages(messages){
  if(!Array.isArray(messages)||messages.length<1||messages.length>18)return false;
  let textLength=0;
  for(const [index,message] of messages.entries()){
    if(!['system','user','assistant'].includes(message?.role))return false;
    if(typeof message.content==='string'){textLength+=message.content.length;continue;}
    const parts=message.content;
    if(message.role!=='user'||index!==messages.length-1||!Array.isArray(parts)||parts.length!==2)return false;
    const [text,image]=parts,url=image?.image_url?.url;
    if(text?.type!=='text'||typeof text.text!=='string'||image?.type!=='image_url'||
      typeof url!=='string'||url.length>maxImageLength||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(url))return false;
    textLength+=text.text.length;
  }
  return textLength<=maxTextLength;
}

function apiError(error,status,details={}){
  return Response.json({error,...details},{status,headers:{'Cache-Control':'no-store'}});
}
function safeDetail(value,key){
  if(typeof value!=='string')return '';
  return value.replaceAll(key,'[chave ocultada]')
    .replace(/\b(?:kafox_live_[\w-]{8,}|sk-[\w-]{8,}|gsk_[\w-]{8,}|AIza[\w-]{15,}|Bearer\s+[^\s,;"']+)/gi,'[chave ocultada]')
    .replace(/data:[^\s"']+/gi,'[anexo ocultado]')
    .replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,650);
}

export async function generate(request){
  if(request.headers.get('Origin')!==new URL(request.url).origin)
    return Response.json({error:'Origem inválida.'},{status:403});
  const key=request.headers.get('X-Planner-Api-Key')||'';
  const authorization='Bearer '+key;
  if(!/^Bearer [\x21-\x7e]{12,512}$/.test(authorization))
    return Response.json({error:'Configure uma chave de API válida.'},{status:400});
  let service,timeoutId,timedOut=false,phase='headers',timeoutSeconds=55,onDisconnect;
  try{
    const body=await request.text();
    if(body.length>3_000_000)return Response.json({error:'Contexto ou imagem grande demais.'},{status:413});
    const {provider='openai',model,messages}=JSON.parse(body);
    if(typeof provider!=='string'||!Object.hasOwn(providers,provider))
      return Response.json({error:'Selecione um provedor compatível.'},{status:400});
    service=providers[provider];
    const modelPattern=provider==='kafox'?/^[a-zA-Z0-9_.:\/-]+(?: \(free\))?$/:/^[a-zA-Z0-9_.:\/-]+$/;
    if(typeof model!=='string'||model.length>100||!modelPattern.test(model))
      return apiError('ID do modelo inválido para '+service.name+'.',400,{provider:service.name,code:'MODEL_ID_INVALID'});
    if(!validMessages(messages))
      return apiError('Configuração da solicitação inválida.',400);
    const hasImage=Array.isArray(messages.at(-1).content);
    const controller=new AbortController();
    if(provider!=='kafox')timeoutId=setTimeout(()=>{timedOut=true;controller.abort();},timeoutSeconds*1000);
    onDisconnect=()=>controller.abort();
    if(request.signal?.aborted)onDisconnect();
    else request.signal?.addEventListener('abort',onDisconnect,{once:true});
    const options={
      redirect:'manual',
      method:'POST',headers:{Authorization:authorization,'Content-Type':'application/json'},
      body:JSON.stringify({model,messages,...(provider==='kafox'
        ?{max_tokens:8000}
        :{response_format:{type:'json_object'},...(provider==='gemini'?{max_tokens:8000}:{max_completion_tokens:8000})})}),
      signal:controller.signal
    };
    let result=await fetch(service.url,options);
    if([307,308].includes(result.status)&&provider==='kafox'){
      const location=result.headers.get('Location');
      const from=new URL(service.url);
      let target;
      try{if(location)target=new URL(location,from);}catch{}
      if(target&&target.origin===from.origin&&!target.username&&!target.password&&!target.search&&!target.hash&&
        target.pathname===from.pathname+'/'){
        result=await fetch(target.href,options);
      }
    }
    if(result.status>=300&&result.status<400){
      return apiError('O provedor respondeu com um redirecionamento inesperado. A chave não foi reenviada para outro endereço.',
        502,{provider:service.name,upstreamStatus:result.status,code:'UPSTREAM_REDIRECT_RESPONSE'});
    }
    phase='body';
    const data=await result.json().catch(error=>{
      if(timedOut)throw error;
      return null;
    });
    if(!result.ok||data?.error){
      const upstreamStatus=result.ok?Number(data.error?.code)||null:result.status;
      const error=({
        400:hasImage?'O provedor recusou a solicitação com imagem.':'O provedor recusou a solicitação.',
        401:'A chave de API foi recusada.',402:'O provedor exige saldo ou pagamento.',403:'O provedor negou o acesso.',
        404:'Modelo ou rota indisponível.',429:'O provedor limitou a solicitação temporariamente.'
      })[upstreamStatus]||'O provedor não conseguiu atender à solicitação.';
      const info=data?.error;
      return apiError(error,upstreamStatus===429?429:502,{provider:service.name,upstreamStatus,
        detail:safeDetail(typeof info==='string'?info:info?.message,key),
        code:safeDetail(String(info?.code??info?.status??''),key)});
    }
    if(!data)return apiError('O provedor retornou uma resposta fora do formato esperado.',502,
      {provider:service.name,upstreamStatus:result.status});
    const choice=data.choices?.[0];
    if(choice?.finish_reason==='length')return apiError('A resposta foi interrompida pelo limite do modelo.',422,{provider:service.name,code:'OUTPUT_TRUNCATED'});
    if(!choice?.message?.content)return Response.json({error:'A IA não retornou uma proposta.'},{status:422});
    return Response.json({content:choice.message.content},{headers:{'Cache-Control':'no-store'}});
  }catch(error){
    if(!service)return apiError('Não foi possível ler a solicitação enviada pelo planner.',400);
    const timeout=timedOut||error?.name==='TimeoutError';
    const message=String(error?.message||'');
    const category=/network policy|egress|outbound|denied|not allowed/i.test(message)?'RESTRICTION':
      /dns|resolve|hostname/i.test(message)?'DNS':
      /ssl|tls|certificate/i.test(message)?'TLS':
      /redirect/i.test(message)?'REDIRECT':'TRANSPORT';
    console.error('AI upstream request failed',{provider:service.name,category:timeout?'TIMEOUT':category,phase});
    return apiError(timeout?(phase==='headers'
      ?'O provedor não iniciou uma resposta em '+timeoutSeconds+' segundos.'
      :'O provedor iniciou a resposta, mas não a concluiu em '+timeoutSeconds+' segundos.'):'O servidor do planner não conseguiu se conectar ao provedor.',
      timeout?504:502,{provider:service.name,code:timeout?(phase==='headers'?'TIMEOUT_HEADERS':'TIMEOUT_BODY'):'UPSTREAM_'+category});
  }finally{
    if(timeoutId!==undefined)clearTimeout(timeoutId);
    if(onDisconnect)request.signal?.removeEventListener('abort',onDisconnect);
  }
}

