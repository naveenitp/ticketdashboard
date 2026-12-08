/* ---------- import ---------- */
async function pickFile(){
  if(window.showOpenFilePicker){
    try{
      const [h]=await showOpenFilePicker({types:[{description:'Spreadsheets',accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx','.xlsm'],'application/vnd.ms-excel':['.xls'],'text/csv':['.csv','.tsv'],'application/vnd.oasis.opendocument.spreadsheet':['.ods']}}]});
      load(await h.getFile(),h);return;
    }catch(e){if(e&&e.name==='AbortError')return}
  }
  $('#file').click();
}
$('#open').onclick=pickFile;
document.addEventListener('click',e=>{if(e.target.id==='open2')pickFile()});
$('#file').onchange=e=>e.target.files[0]&&load(e.target.files[0],null);
['dragover','dragenter'].forEach(ev=>document.addEventListener(ev,e=>{e.preventDefault();$('#drop')&&$('#drop').classList.add('over')}));
document.addEventListener('dragleave',e=>{e.preventDefault();$('#drop')&&$('#drop').classList.remove('over')});
document.addEventListener('drop',async e=>{
  e.preventDefault();$('#drop')&&$('#drop').classList.remove('over');
  const it=e.dataTransfer.items&&e.dataTransfer.items[0],file=e.dataTransfer.files[0];
  let h=null;
  try{if(it&&it.getAsFileSystemHandle)h=await it.getAsFileSystemHandle()}catch(_){}
  if(h&&h.kind==='file')load(await h.getFile(),h);else if(file)load(file,null);
});
async function load(file,handle){
  try{
    wb=XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true});
    src={kind:'file',name:file.name,handle,gsId:'',gid:{},syncUrl:''};pending=[];
    wbReady();
  }catch(err){alert('Could not read that file. Try saving it as .xlsx or .csv and importing again.')}
}
