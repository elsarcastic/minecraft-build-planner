function redact(value,key){
  return typeof value==='string'?value.replaceAll(key,'[chave ocultada]')
    .replace(/\bsk-[\w-]{8,}/gi,'[chave ocultada]')
    .replace(/data:[^\s"']+/gi,'[anexo ocultado]').slice(0,650):'';
}

export async function requestOpenRouter(key,model,messages){
  let response;
  try{
    response=await fetch('https://openrouter.ai/api/v1/chat/completions',{
      method:'POST',mode:'cors',credentials:'omit',redirect:'error',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model,messages,response_format:{type:'json_object'},max_tokens:8000}),
      signal:AbortSignal.timeout(55000)
    });
  }catch(error){
    if(error?.name==='TimeoutError'||error?.name==='AbortError')
      throw new Error('OpenRouter · TIMEOUT — A API demorou mais de 55 segundos para responder.');
    throw new Error('OpenRouter · CONEXÃO — O navegador não conseguiu alcançar a API.');
  }
  const result=await response.json().catch(()=>null);
  if(!response.ok||result?.error){
    const status=response.ok?result.error?.code:response.status;
    const http=/^[45][0-9]{2}$/.test(String(status))?' · HTTP '+status:'';
    const detail=redact(typeof result?.error==='string'?result.error:result?.error?.message,key);
    throw new Error('OpenRouter'+http+' — '+(detail||'A API não conseguiu atender à solicitação.'));
  }
  const choice=result?.choices?.[0];
  if(choice?.finish_reason==='length')return {truncated:true};
  if(typeof choice?.message?.content!=='string'||!choice.message.content.trim())
    throw new Error('OpenRouter — A API não retornou uma proposta.');
  return {content:choice.message.content};
}
