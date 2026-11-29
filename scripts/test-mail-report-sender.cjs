const assert=require('node:assert/strict'),net=require('node:net'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os')
const {createMailReportSender}=require('../electron/mailReportSender.cjs')
;(async()=>{
 const messages=[],connections=new Set()
 const server=net.createServer(socket=>{
   connections.add(socket);socket.on('close',()=>connections.delete(socket));socket.setEncoding('utf8');socket.write('220 localhost test SMTP\r\n')
   let buffer='',data=false,lines=[]
   socket.on('data',chunk=>{buffer+=chunk;let end;while((end=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+2)
     if(data){if(line==='.'){messages.push(lines.join('\r\n'));lines=[];data=false;socket.write('250 queued\r\n')}else lines.push(line);continue}
     if(/^EHLO/.test(line))socket.write('250-localhost\r\n250 AUTH PLAIN\r\n')
     else if(/^AUTH/.test(line))socket.write('235 authenticated\r\n')
     else if(/^DATA/.test(line)){data=true;socket.write('354 end with dot\r\n')}
     else if(/^QUIT/.test(line)){socket.end('221 bye\r\n')}
     else socket.write('250 OK\r\n')
   }})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
   const root=await fs.mkdtemp(path.join(os.tmpdir(),'ganshale-mail-sender-'))
   const settings={account:'sender@example.com',recipient:'receiver@example.com',smtpHost:'smtp.example.com',smtpPort:587,imapHost:'imap.example.com',imapPort:993,displayName:'测试发件人',hourlyLimit:20,enabled:true,daily:true,weekly:true,monthly:true}
   let stored={settings,password:'test-only-password'}
   const createTransport=options=>{
     assert.equal(options.requireTLS,true);assert.equal(options.tls.rejectUnauthorized,true);assert.equal(options.disableFileAccess,true);assert.equal(options.logger,false)
     // Only this isolated loopback server is plaintext. Production requires TLS.
     return require('nodemailer').createTransport({...options,host:'127.0.0.1',port:server.address().port,secure:false,requireTLS:false,ignoreTLS:true})
   }
   const sender=createMailReportSender({getStored:async()=>stored,getStatePath:()=>path.join(root,'state.json'),createTransport})
   assert.equal((await sender.verify()).ok,true);assert.equal(messages.length,0)
   for(const [kind,date]of[['daily','2026-11-27'],['weekly','2026-11-23'],['monthly','2026-11']]){
     assert.equal((await sender.send({kind,date,content:'中文报告内容'})).ok,true)
     assert.ok(messages.at(-1).includes('X-Ganshale-Report-Type: '+kind))
     assert.ok(messages.at(-1).includes('To: receiver@example.com'))
     assert.ok(messages.at(-1).includes('text/plain; charset=utf-8'))
     assert.ok(messages.at(-1).includes(Buffer.from('中文报告内容\n').toString('base64')))
   }
   assert.equal(messages.length,3)
   const duplicate=await sender.send({kind:'daily',date:'2026-11-27',content:'中文报告内容'});assert.ok(duplicate.duplicate);assert.equal(messages.length,3)
   stored={...stored,settings:{...settings,weekly:false}};assert.ok((await sender.send({kind:'weekly',date:'2026-11-23',content:'other'})).skipped)
   stored={...stored,settings:{...settings,enabled:false}};assert.ok((await sender.send({kind:'daily',date:'2026-11-26',content:'other'})).skipped)
   stored={...stored,settings:{...settings,hourlyLimit:1}};assert.equal((await sender.send({kind:'daily',date:'2026-11-26',content:'other'})).ok,false)
   assert.equal((await sender.send({kind:'invalid',date:'../bad',content:'x'})).ok,false)
   assert.equal(messages.length,3)
   console.log('PASS: SMTP authentication verification, 3 real loopback SMTP deliveries, recipients, UTF-8 TXT attachments, type headers, deduplication, disabled/type filtering, hourly cap and payload validation. No external email sent.')
 }finally{for(const socket of connections)socket.destroy();await new Promise(resolve=>server.close(resolve))}
})().catch(error=>{console.error(error);process.exitCode=1})
