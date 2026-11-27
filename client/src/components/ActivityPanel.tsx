import { Activity } from "../lib/api";
export default function ActivityPanel({items}:{items:Activity[]}) {
  return <div className="activity-list">{items.length===0?<p className="empty-note">No activity recorded yet.</p>:items.map(a=><div className="activity-item" key={a.id}><span className="activity-dot"/><div><strong>{a.message}</strong><p>{new Date(a.createdAt).toLocaleString()}</p></div></div>)}</div>;
}
