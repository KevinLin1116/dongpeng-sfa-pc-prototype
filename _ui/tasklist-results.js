/* Standalone task execution result object fixture for the static prototype.
   Production writes one row per task_list_id × task_item_id; both PC routes query this object. */
(function(g){
  const state={
    ready:'待开始',
    todo:'待执行',
    doing:'执行中',
    audit:'审核中',
    sales_audit:'审核中',
    correct:'待更正',
    reject:'待更正',
    done:'已完成',
    cancel:'已取消'
  };
  const NO_APPROVAL_ITEMS=['竞品任务','竞品品牌','到店赋能工作清单'];

  function deptOf(owner,region){
    const persons=(g.OrgData&&typeof g.OrgData.persons==='function')?g.OrgData.persons():(g.OrgData&&Array.isArray(g.OrgData.PERSONS)?g.OrgData.PERSONS:[]);
    const hit=persons.find(p=>p.name===owner);
    if(hit&&hit.dept)return hit.dept;
    if(!region)return '—';
    return /大区$/.test(region)?region:(region+'大区');
  }

  function build(){
    const out=[];
    const listDaySeq={};
    const resDaySeq={};
    const nowMs=Date.now();
    const pubs=Tenant.scoped(PubData.all());
    pubs.forEach(p=>{
      const pst=PubData.normalizePubState?PubData.normalizePubState(p.st):p.st;
      if(pst==='wait'||pst==='cancel')return;
      const yymmdd=PubData.dateCode?PubData.dateCode(p):'261101';
      (p.objs||[]).forEach(o=>{
        listDaySeq[yymmdd]=(listDaySeq[yymmdd]||0)+1;
        const ost=PubData.normalizeObjState?PubData.normalizeObjState(o.s):o.s;
        if(ost==='cancel')return;
        const taskListId='TL-'+yymmdd+'-'+String(listDaySeq[yymmdd]).padStart(5,'0');
        const resDate=(o.t&&o.t.length>=10)?o.t.slice(2,10).replace(/-/g,''):yymmdd;
        const delegated=!!(p.storeDelegation&&p.storeDelegation.enabled&&o.delegateToStore);
        const taskStatus=pst==='ready'?'待开始':(state[ost]||'待执行');
        const ov=PubData.overdueStatus?PubData.overdueStatus(o,p,nowMs):'未逾期';
        (p.itemNames||[]).forEach((name,index)=>{
          resDaySeq[resDate]=(resDaySeq[resDate]||0)+1;
          const resultId='TR-'+resDate+'-'+String(resDaySeq[resDate]).padStart(6,'0');
          const itemId=TaskItemResultSamples.idForName(name)||('custom-'+index);
          const fields=TaskItemResultSamples.fields(name);
          const sampleValues=TaskItemResultSamples.values(name,taskStatus);
          const values={};fields.forEach((field,i)=>{values[field.key]=sampleValues[i]||'—'});
          let approvalStatus='—';
          if(ost==='audit'||ost==='sales_audit') approvalStatus='审核中';
          else if(ost==='correct'||ost==='reject') approvalStatus=o.recalled?'已撤回':'已驳回';
          else if(ost==='done') approvalStatus=NO_APPROVAL_ITEMS.indexOf(name)>=0?'无需审批':'已通过';
          out.push({
            tenant:p.tenant||'bath',
            resultId,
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
            execDept:deptOf(o.owner,o.region),
            storeDelegated:delegated,
            execSide:delegated?'门店侧执行':'业务员执行',
            salesReview:o.salesReview||null,
            startAt:p.start,
            dueAt:p.end,
            executionStatus:taskStatus,
            overdueStatus:ov,
            approvalStatus,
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

  let cache=null,cacheKey='';
  function fingerprint(){
    const parts=[];
    Tenant.scoped(PubData.all()).forEach(p=>{
      let done=0,aud=0,cor=0,dl=0,can=0,doing=0;
      (p.objs||[]).forEach(o=>{
        const ost=PubData.normalizeObjState?PubData.normalizeObjState(o.s):o.s;
        if(ost==='done')done++;
        if(ost==='audit')aud++;
        if(ost==='correct')cor++;
        if(ost==='doing')doing++;
        if(ost==='cancel')can++;
        if(o.delegateToStore)dl++;
      });
      parts.push(p.no+'/'+p.st+'/'+p.end+'/'+(p.lateEnd||'')+'/'+(p.objs?p.objs.length:0)+'/'+(p.itemNames?p.itemNames.join(','):'')+'/'+done+'/'+aud+'/'+cor+'/'+doing+'/'+can+'/'+dl);
    });
    return parts.join('|');
  }
  function all(){
    const key=fingerprint();
    if(cache&&cacheKey===key)return cache;
    cacheKey=key;cache=build();
    return cache;
  }
  function dayCount(yymmdd){
    const prefix='TR-'+yymmdd+'-';
    let max=0;
    all().forEach(row=>{
      const id=String(row.resultId||'');
      if(id.indexOf(prefix)===0){
        const n=parseInt(id.slice(prefix.length),10);
        if(n>max)max=n;
      }
    });
    return max;
  }
  g.TaskListResults={
    all,
    dayCount,
    byTaskList:id=>all().filter(row=>row.taskListId===id),
    byItem:key=>{
      const name=TaskItemResultSamples.nameForId(key)||key;
      return all().filter(row=>row.taskItemId===key||row.taskItemName===name);
    }
  };
})(window);
