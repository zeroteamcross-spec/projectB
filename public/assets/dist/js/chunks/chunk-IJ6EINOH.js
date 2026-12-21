function t(r,n){let e=String(r??"").trim();return e.includes("@")?{email:e,password:n}:{buyer_username:e.toLowerCase(),password:n}}export{t as a};
