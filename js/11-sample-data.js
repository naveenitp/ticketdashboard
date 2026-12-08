/* ---------- sample data ---------- */
$('#sample').onclick=()=>{
  const reg=['North','South','East','West'],cat=['Laptops','Phones','Tablets','Monitors','Accessories'],st=['Delivered','Shipped','Pending','Returned'],pay=['Card','UPI','Cash','Wallet'];
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pk=a=>a[Math.floor(rnd()**1.4*a.length)];
  const d=[];
  for(let i=0;i<240;i++)d.push({OrderID:1000+i,Region:pk(reg),Category:pk(cat),Status:pk(st),Payment:rnd()<.07?'':pk(pay),Quantity:1+Math.floor(rnd()*5),Amount:Math.round(200+rnd()*2800),OrderDate:new Date(2026,Math.floor(rnd()*11),1+Math.floor(rnd()*27))});
  const people=['Asha','Ravi','Meera','Karan','Sneha'],stat=['To Do','In Progress','In Review','Done'],pri=['Highest','High','Medium','Low'],typ=['Bug','Story','Task'];
  const ttl=['Fix login timeout','Add export to CSV for the monthly finance report so the team can reconcile numbers without manual copying','Update pricing page','Refactor order API to remove the legacy endpoints and simplify error handling across all services','Write onboarding docs','Investigate slow dashboard on large datasets and capture a profile for the team','Migrate to new auth provider','Improve search relevance'];
  const desc=['Users are logged out after a few minutes of inactivity. Extend the session timeout and add a silent token refresh so people are not interrupted mid-task.','Finance needs a CSV export of the monthly report. Include all filters, keep the column order, and make sure large reports do not time out.','Refresh the pricing page copy and tables with the new plans. Check the page on mobile and update the comparison section.','Remove the legacy endpoints from the order API and standardise error responses. Update the client apps and the API docs.','Write onboarding docs for new team members covering setup, access requests and the first-week checklist.','The dashboard is slow with large datasets. Capture a profile, find the slowest queries and agree a target load time.','Move sign-in to the new auth provider. Plan the migration, test with a pilot group and prepare a rollback.','Improve search ranking for short queries and typos. Review the top 50 failed searches and tune the weights.'];
  const t=[];for(let i=0;i<28;i++){const b=new Date();b.setHours(0,0,0,0);const off=i%6===0?0:Math.floor(rnd()*25)-12,blank=rnd()<.1,ago=5+Math.floor(rnd()*16);t.push({'Issue key':'PROJ-'+(101+i),Summary:ttl[i%8]+(i>=8?' ('+(Math.floor(i/8)+1)+')':''),Description:desc[i%8],Module:['Auth','Billing','Search','Dashboard','Mobile'][i%5],Type:typ[i%3],Status:stat[Math.floor(rnd()*4)],Priority:pri[Math.floor(rnd()*4)],Assignee:rnd()<.12?'':people[Math.floor(rnd()*5)],Created:new Date(b.getFullYear(),b.getMonth(),b.getDate()+off-ago),'Due date':blank?'':new Date(b.getFullYear(),b.getMonth(),b.getDate()+off)})}
  wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d,{cellDates:true}),'Orders');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(t,{cellDates:true}),'Jira Tasks');
  src={kind:'sample',name:'Sample workbook',handle:null,gsId:'',gid:{},syncUrl:''};pending=[];
  wbReady();
};
