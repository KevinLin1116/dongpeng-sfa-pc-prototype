/* Standalone task execution result object fixture for the static prototype.
   Production writes one row per task_list_id × task_item_id; both PC routes query this object. */
(function(g){
  const state={todo:'未开始',audit:'待审批',sales_audit:'待业务员审核',reject:'待补充',done:'已完成'};
  /* 一个发布下的每个覆盖对象都有一条任务清单，编号跨发布全局连续
     （任务清单.html / 任务发布详情.html 用的是同一套算法，改一处必须三处一起改） */
  function build(){
    const out=[];
    let listSeq=0;
    const pubs=Tenant.scoped(PubData.all());
    pubs.forEach(p=>{
      if(p.st==='wait'||p.st==='cancel')return;
      (p.objs||[]).forEach(o=>{
        const listNo=String(++listSeq).padStart(3,'0');
        const shortDate=(p.no||'P20261101000').slice(5,9);
        const taskListId='TL-'+shortDate+'-'+listNo;
        const delegated=!!(p.storeDelegation&&p.storeDelegation.enabled&&o.delegateToStore);
        (p.itemNames||[]).forEach((name,index)=>{
          const itemId=TaskItemResultSamples.idForName(name)||('custom-'+index);
          const fields=TaskItemResultSamples.fields(name);
          const taskStatus=state[o.s]||'未开始';
          const sampleValues=TaskItemResultSamples.values(name,taskStatus);
          const values={};fields.forEach((field,i)=>{values[field.key]=sampleValues[i]||'—'});
          out.push({
            tenant:p.tenant||'bath',
            resultId:'TR-'+shortDate+'-'+listNo+'-'+String(index+1).padStart(2,'0'),
            taskListId,
            taskItemId:itemId,
            taskItemName:name,
            taskName:p.name,
            releaseId:p.no,
            businessObjectType:p.obj,
            businessObjectId:o.code,
            businessObjectName:o.name,
            region:o.region,
            assignee:o.owner,
            storeDelegated:delegated,
            execSide:delegated?'门店侧执行':'业务员执行',
            salesReview:o.salesReview||null,
            startAt:p.start,
            dueAt:p.end,
            executionStatus:taskStatus,
            approvalStatus:o.s==='audit'?'待审批':o.s==='sales_audit'?'待业务员审核':o.s==='reject'?'待补充':o.s==='done'?'已通过':'未提交',
            submittedAt:o.t||'',
            fields,
            values,
            schemaVersion:'V1',
            isExample:true
          });
        });
      });
    });
    return out;
  }
  /* 放开数量后条数上千，页面又会反复调 all()（byTaskList 每次都过滤一遍），
     用一个便宜的状态指纹兜住，避免每次渲染都重建一遍结果对象 */
  let cache=null,cacheKey='';
  function fingerprint(){
    const parts=[];
    Tenant.scoped(PubData.all()).forEach(p=>{
      let done=0,sa=0,rej=0,dl=0;
      (p.objs||[]).forEach(o=>{
        if(o.s==='done')done++;
        if(o.s==='sales_audit')sa++;
        if(o.s==='reject')rej++;
        if(o.delegateToStore)dl++;
      });
      parts.push(p.no+'/'+p.st+'/'+(p.objs?p.objs.length:0)+'/'+done+'/'+sa+'/'+rej+'/'+dl);
    });
    return parts.join('|');
  }
  function all(){
    const key=fingerprint();
    if(cache&&cacheKey===key)return cache;
    cacheKey=key;cache=build();
    return cache;
  }
  g.TaskListResults={
    all,
    byTaskList:id=>all().filter(row=>row.taskListId===id),
    byItem:key=>{
      const name=TaskItemResultSamples.nameForId(key)||key;
      return all().filter(row=>row.taskItemId===key||row.taskItemName===name);
    }
  };
})(window);
