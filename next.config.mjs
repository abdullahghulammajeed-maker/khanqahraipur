export default {
 devIndicators:false,
 experimental:{cpus:2},
 async redirects(){return ['/', '/index.html','/raipur.html'].map(source=>({source,destination:'/ar',permanent:false}))},
 async headers(){return [{source:'/:path*',headers:[
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
 {key:'X-Frame-Options',value:'DENY'}
 ]}]}
}
