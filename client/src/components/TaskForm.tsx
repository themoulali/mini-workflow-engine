import { FormEvent, useEffect, useState } from "react";
import { Task } from "../lib/api";
type Props = { task: Task | null; onSave: (data: any) => Promise<void>; onCancel: () => void };
export default function TaskForm({task,onSave,onCancel}:Props) {
  const [title,setTitle]=useState(""); const [description,setDescription]=useState("");
  const [priority,setPriority]=useState("MEDIUM"); const [dueDate,setDueDate]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{setTitle(task?.title??"");setDescription(task?.description??"");setPriority(task?.priority??"MEDIUM");setDueDate(task?.dueDate?task.dueDate.slice(0,10):"");},[task]);
  async function submit(e:FormEvent){e.preventDefault();setBusy(true);try{await onSave({title,description,priority,dueDate:dueDate?new Date(`${dueDate}T00:00:00.000Z`).toISOString():null});}finally{setBusy(false);}}
  return <form className="task-form" onSubmit={submit}>
    <div className="form-heading"><div><span className="eyebrow">{task?"UPDATE TASK":"NEW ITEM"}</span><h2>{task?"Edit task":"Create a task"}</h2></div><button type="button" className="icon-button" onClick={onCancel}>×</button></div>
    <label>Task title<input autoFocus required minLength={2} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to get done?"/></label>
    <label>Description <span className="muted">(optional)</span><textarea maxLength={2000} rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add a little context…"/></label>
    <div className="form-grid"><label>Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></label><label>Due date<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label></div>
    <div className="form-actions"><button type="button" className="button secondary" onClick={onCancel}>Cancel</button><button disabled={busy} className="button primary">{busy?"Saving…":task?"Save changes":"Create task"}</button></div>
  </form>;
}
