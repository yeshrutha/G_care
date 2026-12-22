export function reminderDetails(reminder) {
 try { const data=JSON.parse(reminder.notes || '{}'); if(data.kind==='guardian-reminder-v1') return {...reminder,...Object.fromEntries(['photo','pillName','dosage','mealType','routineDescription','videoUrl','hospitalName'].filter(k=>typeof data[k]==='string').map(k=>[k,data[k]]))}; } catch {}
 return reminder;
}
export function buildWatchReminders(data, patient) {
 const meds=(data.medications||[]).filter(m=>m.elder_id===patient.id && m.active!==false).flatMap(m=>(m.times||[]).filter(Boolean).map((time,index)=>({id:'med-'+m.id+'-'+index,elderId:patient.id,elderName:patient.full_name,type:'medication',title:m.brand_name,pillName:m.brand_name,dosage:m.dose_amount>0?m.dose_amount+' '+m.dose_unit:'',photo:m.photo||'',time,repeat:'daily',verified:false})));
 const alarms=(data.alarms||[]).filter(a=>a.elderId===patient.id && a.status!=='Paused').map(a=>{const med=a.type==='medication'?(data.medications||[]).find(m=>m.elder_id===patient.id&&m.active!==false&&m.brand_name===a.title):null;return {...reminderDetails(a),id:'alarm-'+a.id,elderName:patient.full_name,repeat:a.repeat||'daily',verified:false,...(med?{photo:a.photo||reminderDetails(a).photo||med.photo||'',pillName:med.brand_name,dosage:med.dose_amount>0?med.dose_amount+' '+med.dose_unit:''}:{})};});
 const d=new Date();const today=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 return [...meds,...alarms].map(r=>{const ack=(data.reminderAcknowledgements||[]).find(a=>a.elderId===patient.id&&a.reminderId===r.id&&a.occurrenceDate===today);return ack?{...r,verified:true,acknowledgementDate:today}:r;});
}

