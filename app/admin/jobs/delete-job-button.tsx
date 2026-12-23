"use client";
import { deleteJob } from "./actions";

export default function DeleteJobButton({id,title}:{id:string;title:string}) {
  return <form action={deleteJob} onSubmit={(event)=> {
    if (!window.confirm(`Remove "${title}"? If applications exist, the vacancy will be archived and candidate records kept. If there are no applications, it will be permanently deleted.`)) event.preventDefault();
  }}>
    <input type="hidden" name="id" value={id}/>
    <button className="text-button" type="submit">Remove</button>
  </form>;
}
