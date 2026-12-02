import { run } from '../src/lib/challenge/dispatch'
run().then(result=>console.info(JSON.stringify(result))).catch(()=>{
  console.error('Challenge worker failed. Check database access and service configuration.')
  process.exitCode=1
})
