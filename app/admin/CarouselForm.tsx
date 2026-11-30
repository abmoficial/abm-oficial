'use client';
import { useState } from 'react';
import { addCarousel } from './actions';
import { safeVideoUrl, youtubeMedia } from '../../lib/gallery-media';

const inp = { background:'#fff', color:'var(--texto)', border:'1px solid #c9d4ce' } as const;
export default function CarouselForm() {
  const [imageUrl,setImageUrl]=useState('');
  const [videoUrl,setVideoUrl]=useState('');
  const [uploading,setUploading]=useState(false);
  const [error,setError]=useState('');
  const youtube=youtubeMedia(videoUrl);
  const validVideo=!videoUrl.trim()||Boolean(youtube||safeVideoUrl(videoUrl));
  async function onFile(e:React.ChangeEvent<HTMLInputElement>){
    const file=e.target.files?.[0]; if(!file)return;
    setError('');
    if(file.size>4*1024*1024){setError('Selecione uma imagem de até 4 MB.');return;}
    setUploading(true);
    const fd=new FormData();fd.append('file',file);
    try{const r=await fetch('/api/upload',{method:'POST',body:fd});const j=await r.json();if(!r.ok||typeof j.url!=='string')throw Error(j.error||'Falha no upload');setImageUrl(j.url);}
    catch(err){setError(err instanceof Error?err.message:'Falha no upload');}finally{setUploading(false);}
  }
  return <form action={addCarousel} style={{display:'grid',gap:12,maxWidth:560}} onSubmit={e=>{if(uploading||!validVideo||(!imageUrl&&!videoUrl.trim()))e.preventDefault();}}>
    <label className="field" style={{color:'var(--texto)'}}><span>Título (opcional)</span><input name="title" maxLength={160} style={inp}/></label>
    <label className="field" style={{color:'var(--texto)'}}><span>Legenda (opcional)</span><textarea name="caption" rows={2} maxLength={500} style={inp}/></label>
    <label className="field" style={{color:'var(--texto)'}}><span>Enviar imagem</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} disabled={uploading} style={{...inp,padding:10}}/></label>
    {uploading&&<p role="status" className="muted small">Enviando imagem...</p>}{error&&<p role="alert" style={{color:'#a00'}}>{error}</p>}
    {imageUrl&&<div style={{display:'flex',alignItems:'center',gap:12}}><img src={imageUrl} alt="Prévia da imagem" style={{width:120,height:68,objectFit:'contain',borderRadius:8}}/><button type="button" className="btn btn-outline" onClick={()=>setImageUrl('')}>Remover imagem</button></div>}
    <input type="hidden" name="image_url" value={imageUrl}/>
    <label className="field" style={{color:'var(--texto)'}}><span>Link de vídeo ou YouTube Shorts</span><input name="video_url" value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} maxLength={500} placeholder="https://www.youtube.com/shorts/..." style={inp}/><small className="muted">Aceita YouTube, Shorts, youtu.be, lives e links HTTPS de arquivos de vídeo. A imagem pode ser usada como capa de vídeo direto.</small></label>
    {youtube&&<p className="success small">{youtube.vertical?'Short vertical identificado':'Vídeo do YouTube identificado'}</p>}
    {!validVideo&&<p role="alert" style={{color:'#a00'}}>Informe um link válido.</p>}
    <input type="hidden" name="youtube_id" value={youtube?.id||''}/><input type="hidden" name="link_url" value=""/>
    <button type="submit" className="btn btn-primary" disabled={uploading||!validVideo||(!imageUrl&&!videoUrl.trim())}>Adicionar à galeria</button>
  </form>;
}
