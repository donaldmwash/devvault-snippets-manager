"use client";

import { useEffect, useMemo, useState } from "react";
import { Braces, Search, Plus, Code2, FileText, Pin, Copy, Check, Trash2, Pencil, X, Download, Upload, Menu } from "lucide-react";

type Entry = { id:string; type:"snippet"|"note"; title:string; body:string; language:string; tags:string[]; pinned:boolean; updatedAt:string };
const KEY="devvault.entries.v1";
const starters:Entry[]=[
{id:"1",type:"snippet",title:"Debounce a function",language:"TypeScript",tags:["javascript","utility"],pinned:true,updatedAt:"2026-12-10",body:`export function debounce<T extends (...args: any[]) => void>(callback:T, delay=300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), delay);
  };
}`},
{id:"2",type:"snippet",title:"Fetch with error handling",language:"JavaScript",tags:["api","fetch"],pinned:true,updatedAt:"2026-12-09",body:`async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}`},
{id:"3",type:"note",title:"React performance checklist",language:"Markdown",tags:["react","performance"],pinned:false,updatedAt:"2026-12-08",body:`## Before optimising
- Measure with the React Profiler
- Check whether the component really re-renders

## Useful techniques
- Keep state close to where it is used
- Use stable keys when rendering lists
- Memoise only when measurement justifies it`},
{id:"4",type:"snippet",title:"SQL: find duplicate emails",language:"SQL",tags:["database","sql"],pinned:false,updatedAt:"2026-12-07",body:`SELECT email, COUNT(*) AS occurrences
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY occurrences DESC;`},
{id:"5",type:"note",title:"REST API conventions",language:"Markdown",tags:["backend","api"],pinned:false,updatedAt:"2026-12-06",body:`Use nouns for resources and HTTP methods for actions.

- GET /users — list users
- GET /users/:id — fetch one user
- POST /users — create a user
- PATCH /users/:id — update selected fields
- DELETE /users/:id — remove a user

Return meaningful status codes and a consistent error shape.`}
];
const languages=["TypeScript","JavaScript","Python","Java","C#","C++","PHP","SQL","HTML","CSS","Bash","Markdown","Other"];
export default function Home(){
 const [items,setItems]=useState<Entry[]>([]),[ready,setReady]=useState(false),[selected,setSelected]=useState(""),[query,setQuery]=useState(""),[filter,setFilter]=useState("all"),[language,setLanguage]=useState("All"),[tag,setTag]=useState("All"),[modal,setModal]=useState(false),[editing,setEditing]=useState(""),[copied,setCopied]=useState(false);
 const [form,setForm]=useState({type:"snippet" as "snippet"|"note",title:"",body:"",language:"TypeScript",tags:"",pinned:false});
 useEffect(()=>{try{const saved=localStorage.getItem(KEY);const data=saved?JSON.parse(saved):starters;setItems(data);setSelected(data[0]?.id||"");}catch{setItems(starters);setSelected(starters[0].id)}setReady(true)},[]);
 useEffect(()=>{if(ready)localStorage.setItem(KEY,JSON.stringify(items))},[items,ready]);
 const tags=useMemo(()=>Array.from(new Set(items.flatMap(x=>x.tags))).sort(),[items]);
 const shown=useMemo(()=>items.filter(x=>(filter==="all"||(filter==="pinned"?x.pinned:x.type===filter))&&(language==="All"||x.language===language)&&(tag==="All"||x.tags.includes(tag))&&(!query||[x.title,x.body,x.language,...x.tags].join(" ").toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>Number(b.pinned)-Number(a.pinned)),[items,filter,language,tag,query]);
 const active=items.find(x=>x.id===selected)||shown[0];
 function openNew(type:"snippet"|"note"="snippet"){setEditing("");setForm({type,title:"",body:"",language:type==="note"?"Markdown":"TypeScript",tags:"",pinned:false});setModal(true)}
 function openEdit(x:Entry){setEditing(x.id);setForm({type:x.type,title:x.title,body:x.body,language:x.language,tags:x.tags.join(", "),pinned:x.pinned});setModal(true)}
 function save(e:React.FormEvent){e.preventDefault();const now=new Date().toISOString();const next={...form,tags:Array.from(new Set(form.tags.split(",").map(t=>t.trim().replace(/^#/,"")).filter(Boolean))),updatedAt:now};if(editing){setItems(old=>old.map(x=>x.id===editing?{...x,...next}:x));setSelected(editing)}else{const id=crypto.randomUUID();setItems(old=>[{id,...next},...old]);setSelected(id)}setModal(false)}
 function remove(){if(!active||!confirm("Delete this item from this browser?"))return;const rest=items.filter(x=>x.id!==active.id);setItems(rest);setSelected(rest[0]?.id||"")}
 async function copy(){if(!active)return;try{await navigator.clipboard.writeText(active.body);setCopied(true);setTimeout(()=>setCopied(false),1400)}catch{alert("Clipboard unavailable. Select and copy the text manually.")}}
 function exportData(){const url=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="devvault-backup.json";a.click();URL.revokeObjectURL(url)}
 function importData(e:React.ChangeEvent<HTMLInputElement>){const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(String(reader.result));if(!Array.isArray(data)||!data.every(x=>x&&typeof x.title==="string"&&typeof x.body==="string"&&Array.isArray(x.tags)))throw Error();setItems(data);setSelected(data[0]?.id||"");alert("Backup imported.")}catch{alert("Invalid DevVault backup file.")}e.target.value=""};reader.readAsText(file)}
 return <main className="shell">
 <aside className="sidebar"><div className="brand"><span className="mark"><Braces/></span>dev<span>vault</span></div><small className="side-label">WORKSPACE</small>{[["all","All items"],["snippet","Snippets"],["note","Technical notes"],["pinned","Pinned"]].map(([id,label])=><button key={id} className={filter===id?"nav active":"nav"} onClick={()=>setFilter(id)}>{label}<span>{id==="all"?items.length:id==="snippet"?items.filter(x=>x.type==="snippet").length:id==="note"?items.filter(x=>x.type==="note").length:items.filter(x=>x.pinned).length}</span></button>)}<hr/><small className="side-label">LANGUAGES</small>{["TypeScript","JavaScript","Python","SQL","Markdown"].map(l=><button className="tag-nav" key={l} onClick={()=>setLanguage(language===l?"All":l)}>◦ {l}</button>)}<hr/><small className="side-label">QUICK TAGS</small><div className="tags">{tags.map(t=><button key={t} onClick={()=>setTag(tag===t?"All":t)} className={tag===t?"chosen":""}>#{t}</button>)}</div><div className="sidebar-bottom"><b>Your vault</b><span>{items.length} saved items · Local workspace</span></div></aside>
 <section className="main"><header className="topbar"><span>Workspace　/　<strong>{filter==="all"?"All items":filter}</strong></span><div className="top-actions"><label className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your vault..."/></label><button className="primary" onClick={()=>openNew()}><Plus size={16}/> New item</button></div></header>
 <div className="content"><div className="heading"><div><small>● PERSONAL KNOWLEDGE BASE</small><h1>Your developer <em>vault.</em></h1><p>Keep the useful things you learn. Find them when you need them.</p></div><div className="backup"><button onClick={exportData}><Download size={14}/> Export backup</button><label><Upload size={14}/> Import backup<input type="file" accept="application/json" hidden onChange={importData}/></label></div></div>
 <div className="stats"><div><span>Code snippets</span><b>{items.filter(x=>x.type==="snippet").length}</b></div><div><span>Technical notes</span><b>{items.filter(x=>x.type==="note").length}</b></div><div><span>Pinned items</span><b>{items.filter(x=>x.pinned).length}</b></div><div><span>Storage</span><b>Local</b></div></div>
 <div className="workspace"><section className="library"><div className="panel-head"><div><h2>Library <small>{shown.length}</small></h2><p>Your saved snippets and notes</p></div><button onClick={()=>{setFilter("all");setLanguage("All");setTag("All");setQuery("")}}>Clear filters</button></div><div className="tabs">{["all","snippet","note","pinned"].map(t=><button key={t} className={filter===t?"tab-on":""} onClick={()=>setFilter(t)}>{t==="all"?"All items":t==="snippet"?"Snippets":t==="note"?"Notes":"Pinned"}</button>)}</div><div className="entries">{shown.map(x=><button key={x.id} onClick={()=>setSelected(x.id)} className={active?.id===x.id?"entry selected":"entry"}><span className="entry-icon">{x.type==="snippet"?<Code2 size={18}/>:<FileText size={18}/>}</span><span className="entry-copy"><b>{x.title} {x.pinned?"📌":""}</b><small>{x.language}　·　{new Date(x.updatedAt).toLocaleDateString()}</small><span>{x.tags.map(t=>"#"+t).join("　")}</span></span></button>)}{shown.length===0&&<p className="empty">No matches. Try clearing your filters.</p>}</div><footer>Showing {shown.length} of {items.length} items <span>● Saved locally</span></footer></section>
 <section className="detail">{active?<><div className="detail-bar"><span>{active.type==="snippet"?"CODE SNIPPET":"TECHNICAL NOTE"}　/　{active.language.toUpperCase()}</span><div><button title="Pin" onClick={()=>setItems(old=>old.map(x=>x.id===active.id?{...x,pinned:!x.pinned}:x))}><Pin size={16}/></button><button title="Edit" onClick={()=>openEdit(active)}><Pencil size={16}/></button><button title="Delete" onClick={remove}><Trash2 size={16}/></button></div></div><h2>{active.title}</h2><div className="detail-tags">{active.tags.map(t=><span key={t}>#{t}</span>)}</div><div className="code"><div className="code-head"><span>●　●　●</span><span>{active.language.toLowerCase()}</span><button onClick={copy}>{copied?<Check size={13}/>:<Copy size={13}/>} {copied?"Copied":"Copy"}</button></div><pre>{active.body}</pre></div><footer>● Stored on this device <button onClick={()=>openEdit(active)}>Edit this item</button></footer></>:<div className="empty">Select an item or create your first snippet.</div>}</section></div><div className="bottomline">DEVELOPED FOR THE WAY YOU THINK. <span>● PRIVATE BY DEFAULT　·　DEVAULT 1.0</span></div></div></section>
 {modal&&<div className="overlay" onClick={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal" onSubmit={save}><div className="modal-top"><h2>{editing?"Edit item":"Create a new item"}</h2><button type="button" onClick={()=>setModal(false)}><X/></button></div><div className="switch"><button type="button" className={form.type==="snippet"?"on":""} onClick={()=>setForm({...form,type:"snippet",language:"TypeScript"})}>Code snippet</button><button type="button" className={form.type==="note"?"on":""} onClick={()=>setForm({...form,type:"note",language:"Markdown"})}>Technical note</button></div><label>Title<input required maxLength={100} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Name this item"/></label><div className="two"><label>Language<select value={form.language} onChange={e=>setForm({...form,language:e.target.value})}>{languages.map(l=><option key={l}>{l}</option>)}</select></label><label>Tags<input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="react, hooks, utility"/></label></div><label>{form.type==="snippet"?"Code":"Notes"}<textarea required rows={10} value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="Write or paste content here..."/></label><label className="pin-check"><input type="checkbox" checked={form.pinned} onChange={e=>setForm({...form,pinned:e.target.checked})}/> Pin this item</label><div className="modal-actions"><button type="button" onClick={()=>setModal(false)}>Cancel</button><button className="primary">{editing?"Save changes":"Save to vault"}</button></div></form></div>}
 </main>
}