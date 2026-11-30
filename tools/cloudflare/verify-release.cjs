const [origin, expected] = process.argv.slice(2);
(async () => {
  for (let attempt=0; attempt<6; attempt++) {
    const response=await fetch(new URL("/release.json?v="+expected+"-"+attempt, origin), {cache:"no-store"});
    if (response.ok) {
      try { const release=await response.json(); if(release.commit===expected && release.sourceState==="clean") { console.log("Production verified:", expected); return; } } catch {}
    }
    await new Promise(resolve=>setTimeout(resolve,5000));
  }
  throw new Error("Production does not serve the expected clean GitLab commit "+expected);
})().catch(error=>{console.error(error.message);process.exitCode=1});
