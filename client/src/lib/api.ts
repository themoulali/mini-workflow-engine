export type Status = "TODO" | "IN_PROGRESS" | "DONE";
export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Task = { id: string; title: string; description: string; status: Status; priority: Priority; dueDate: string | null; createdAt: string; updatedAt: string };
export type Activity = { id: string; taskId: string; action: string; message: string; changes: string; createdAt: string };
const request = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/api${path}`, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message ?? "Request failed");
  return data as T;
};
export const api = {
  list: (query: string) => request<{items:Task[];pagination:{page:number;limit:number;total:number;totalPages:number}}>(`/tasks?${query}`),
  create: (body: Partial<Task> & {title:string}) => request<{item:Task}>("/tasks",{method:"POST",body:JSON.stringify(body)}),
  update: (id:string,body:Partial<Task>) => request<{item:Task}>(`/tasks/${id}`,{method:"PATCH",body:JSON.stringify(body)}),
  remove: (id:string) => request(`/tasks/${id}`,{method:"DELETE"}),
  detail: (id:string) => request<{item:Task;activity:Activity[]}>(`/tasks/${id}`)
};
