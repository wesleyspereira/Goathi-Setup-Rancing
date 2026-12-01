import React,{useEffect,useState} from 'react'
import {collection,onSnapshot} from 'firebase/firestore'
import './orders.css'
import {db} from './firebase'
import {money} from '../data/shop'
import {resolveOrder,formatOrderNumber,deleteOrder} from './orderService.js'
const labels={pending:'Pendente',sold:'Venda confirmada',lost:'Não vendido'}
export default function Orders(){
 const [rows,setRows]=useState([]),[month,setMonth]=useState(''),[filter,setFilter]=useState('pending'),[values,setValues]=useState({}),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 useEffect(()=>onSnapshot(collection(db,'orders'),s=>setRows(s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0))),()=>setMessage('Não foi possível carregar os pedidos. Confira as regras do Firestore.')),[])
 async function resolve(row,status){
  const amount=values[row.id]??(row.quotedCents==null?'':row.quotedCents/100)
  const cents=Math.round(Number(amount)*100)
  if(status==='sold'&&(!Number.isSafeInteger(cents)||cents<=0))return setMessage('Informe um valor recebido maior que zero.')
  if(!window.confirm(status==='sold'?`Confirmar venda de ${money(cents/100)} e lançar no caixa?`:'Marcar este pedido como não vendido?'))return
  setBusy(true);setMessage('')
  try{await resolveOrder(row.id,status,cents);setMessage(status==='sold'?'Venda confirmada e receita lançada no caixa.':'Pedido marcado como não vendido.')}catch(e){setMessage(e.message)}finally{setBusy(false)}
 }
 const inMonth=r=>!month || (r.createdAt?.toDate && new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(r.createdAt.toDate()).startsWith(month))
 const monthly=rows.filter(inMonth)
 async function remove(row){
  const code=formatOrderNumber(row.number)||row.id
  if(!window.confirm(`Excluir definitivamente o pedido ${code}? O número não será reutilizado.`))return
  setBusy(true);setMessage('')
  try{await deleteOrder(row.id);setMessage('Pedido não vendido excluído.')}catch{setMessage('Não foi possível excluir o pedido. Confira sua conexão e as regras do Firebase.')}finally{setBusy(false)}
 }
 const visible=monthly.filter(r=>filter==='all'||r.status===filter)
 return <section className="admin-panel orders-panel">
  <header className="orders-heading"><div><p className="orders-eyebrow">GESTÃO COMERCIAL</p><h2>Pedidos do site</h2><p>Acompanhe solicitações e confirme suas vendas.</p></div><span className="orders-total">{monthly.length} pedidos no período</span></header>
  <div className="orders-toolbar"><label>Período<input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label><button className="orders-secondary" onClick={()=>setMonth('')}>Todos os meses</button></div>
  <div className="orders-tabs" aria-label="Filtrar por status">{[['all','Todos'],...Object.entries(labels)].map(([id,label])=><button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}<span>{monthly.filter(r=>id==='all'||r.status===id).length}</span></button>)}</div>
  <p role="status">{message}</p><div className="orders-list">{visible.map(r=><article className="order-card" key={r.id}>
   <header className="order-card-heading"><div><span className="order-code">{formatOrderNumber(r.number)||r.id}</span><h3>{r.productName}</h3></div><span className={`order-status order-status--${r.status}`}>{labels[r.status]}</span></header>
   <div className="order-details"><div><small>CLIENTE</small><strong>{r.name||'Cliente não informado'}</strong>{r.phone?<a href={`tel:${r.phone.replace(/[^+0-9]/g,'')}`}>{r.phone}</a>:<span>Contato não informado</span>}{r.email&&<a href={`mailto:${r.email}`}>{r.email}</a>}</div><div><small>DATA DO PEDIDO</small><span>{r.createdAt?.toDate().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})||'Registrando…'}</span>{r.circuit&&<><small>CIRCUITO</small><span>{r.circuit}</span></>}</div><div><small>VALOR SOLICITADO</small><strong className="order-value">{r.quotedCents==null?'A consultar':money(r.quotedCents/100)}</strong>{r.status==='sold'&&<span>Recebido: {money(r.receivedCents/100)}</span>}</div></div>
   {r.notes&&<p className="order-notes">{r.notes}</p>}
   {r.status!=='sold'&&<footer className="order-actions">{r.status==='pending'&&<><label>Valor recebido (R$)<input type="number" min="0.01" max="1000000" step="0.01" value={values[r.id]??(r.quotedCents==null?'':r.quotedCents/100)} onChange={e=>setValues({...values,[r.id]:e.target.value})}/></label><button disabled={busy} onClick={()=>resolve(r,'sold')}>Confirmar venda</button><button className="orders-secondary" disabled={busy} onClick={()=>resolve(r,'lost')}>Não vendido</button></>}<button className="orders-delete" disabled={busy} onClick={()=>remove(r)}>Excluir pedido</button></footer>}
  </article>)}</div>{!visible.length&&<div className="orders-empty"><h3>Nenhum pedido encontrado</h3><p>Selecione outro período ou status para consultar seus pedidos.</p></div>}
 </section>
}
