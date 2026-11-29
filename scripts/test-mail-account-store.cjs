const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto')
const store=require('../electron/mailAccountStore.cjs')
;(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'ganshale-mail-test-')),file=path.join(root,'mail.enc'),key=crypto.randomBytes(32)
 // Test double only; production uses Electron safeStorage / Windows DPAPI.
 const secure={isEncryptionAvailable:()=>true,encryptString(text){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv),body=Buffer.concat([c.update(text),c.final()]);return Buffer.concat([iv,c.getAuthTag(),body])},decryptString(data){const d=crypto.createDecipheriv('aes-256-gcm',key,data.subarray(0,12));d.setAuthTag(data.subarray(12,28));return Buffer.concat([d.update(data.subarray(28)),d.final()]).toString()}}
 const settings={account:'test@example.com',smtpHost:'smtp.example.com',smtpPort:465,imapHost:'imap.example.com',imapPort:993,displayName:'测试',hourlyLimit:20}
 await store.save(file,secure,{settings,password:'test-only-secret'})
 assert.ok(!(await fs.readFile(file)).includes(Buffer.from('test-only-secret')))
 await store.save(file,secure,{settings:{...settings,hourlyLimit:30},password:''})
 const result=await store.read(file,secure);assert.equal(result.password,'test-only-secret');assert.equal(result.settings.hourlyLimit,30)
 await assert.rejects(()=>store.save(file,secure,{settings:{...settings,account:'new@example.com'},password:''}))
 await assert.rejects(()=>store.save(file,{isEncryptionAvailable:()=>false},{settings,password:'x'}))
 assert.throws(()=>store.validate({...settings,smtpPort:0}));assert.throws(()=>store.validate({...settings,displayName:'bad\r\nheader'}))
 console.log('PASS: encrypted-store adapter, blank password preservation, account-change protection, validation and encryption-unavailable failure')
})().catch(error=>{console.error(error);process.exitCode=1})
