export function parseProposal(content){
  try{return JSON.parse(content.trim().replace(/^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i,'$1'));}
  catch{throw new Error('A IA retornou uma resposta fora do formato esperado.');}
}

const maxRequests=12;

function changed(before,after){
  return before.size!==after.size||[...after].some(([key,id])=>!before.has(key)||before.get(key)!==id);
}

export async function generateProposal({send,validate,progress}){
  const first=await send('');
  if(!first.truncated)return parseProposal(first.content);
  const operations=[];
  let batchSize=24;
  let message='',previousEdits=new Map();
  for(let request=2;request<=maxRequests;request++){
    progress({request,maxRequests,operations:operations.length});
    const result=await send([
      'Generate the requested build in batches. Return JSON with message, operations, and a boolean done.',
      'Use at most '+batchSize+' operations this turn. Keep the message brief. Never repeat a completed operation.',
      'Continue from the operations already generated below. Set done=true only once the entire request is complete.',
      'If done=false, include at least one new operation. Use cuboids for large areas.',
      'Operations already generated: '+JSON.stringify(operations)
    ].join('\n'));
    if(result.truncated){
      if(batchSize<=3)break;
      batchSize=Math.max(3,Math.floor(batchSize/2));
      continue;
    }
    const part=parseProposal(result.content);
    if(typeof part?.done!=='boolean'||!Array.isArray(part.operations)||
      part.operations.length>batchSize||(!part.done&&!part.operations.length))
      throw new Error('A IA não conseguiu seguir o formato de geração em etapas. Nenhuma parte foi aplicada.');
    operations.push(...part.operations);
    message=part.message||message;
    const proposal={message,operations};
    const {edits}=validate(proposal);
    if(part.done)return proposal;
    if(!changed(previousEdits,edits))
      throw new Error('A IA repetiu uma etapa sem avançar na construção. Nenhuma parte foi aplicada.');
    previousEdits=edits;
  }
  throw new Error('A IA não terminou a construção dentro do limite de etapas. Nenhuma parte foi aplicada.');
}
