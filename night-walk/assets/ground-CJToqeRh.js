import{Br as e,It as t,Jn as n,Qn as r,T as i,Vt as a,ar as o,bt as s,jr as c,xt as l}from"./three.core-BRyO0Btx.js";import{a as u,i as d,r as f,s as p,t as m}from"./texture-loader-Bg98U4ua.js";var h=1.6,g={patchMetres:1.5,macroMetres:3.5,macroAmount:.12};function _(){let e=new Uint8Array(4096),t=0x9e3779b9;for(let n=0;n<e.length;n++){t=t+0x6d2b79f5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r,e[n]=((r^r>>>14)>>>0)%256}return e}var v;function y(){return v||(v=new i(_(),64,64,n,c),v.wrapS=v.wrapT=r,v.magFilter=s,v.minFilter=l,v.generateMipmaps=!0,v.anisotropy=8,v.needsUpdate=!0),v}var b=`
uniform sampler2D nwNoise;
// x: tile coordinates to index noise texels. y: tile coordinates to macro noise texels.
// z: the macro amount.
uniform vec3 nwNoRepeat;
vec2 nwDx;
vec2 nwDy;
vec2 nwOffsetA;
vec2 nwOffsetB;
float nwBlend;

// The noise with smooth steps between its texels, p in texels, its mip from p (not from the
// stepped coordinate, whose gradient jumps at every texel edge and drew crawling lines there).
float nwSmoothNoise( vec2 p ) {
	vec2 f = fract( p );
	return textureGrad( nwNoise, ( floor( p ) + f * f * ( 3.0 - 2.0 * f ) + 0.5 ) / 64.0, dFdx( p ) / 64.0, dFdy( p ) / 64.0 ).r;
}

// The colour fetch: picks the two offsets and the blend the other maps reuse.
vec4 nwColour( sampler2D tex, vec2 uv ) {
	nwDx = dFdx( uv ) * ${h.toFixed(2)};
	nwDy = dFdy( uv ) * ${h.toFixed(2)};
	float index = texture( nwNoise, uv * nwNoRepeat.x / 64.0 ).r * 8.0;
	float a = floor( index );
	nwOffsetA = sin( vec2( 3.0, 7.0 ) * a );
	nwOffsetB = sin( vec2( 3.0, 7.0 ) * ( a + 1.0 ) );
	vec4 colourA = textureGrad( tex, uv + nwOffsetA, nwDx, nwDy );
	vec4 colourB = textureGrad( tex, uv + nwOffsetB, nwDx, nwDy );
	vec3 d = colourA.rgb - colourB.rgb;
	nwBlend = smoothstep( 0.3, 0.7, fract( index ) - 0.3 * ( d.r + d.g + d.b ) );
	vec4 colour = mix( colourA, colourB, nwBlend );
	vec2 m = uv * nwNoRepeat.y;
	float macro = 0.65 * nwSmoothNoise( m ) + 0.35 * nwSmoothNoise( m * 2.3 + vec2( 17.0, 5.0 ) );
	colour.rgb *= 1.0 + nwNoRepeat.z * ( 2.0 * macro - 1.0 );
	return colour;
}

// Any other map of the same surface, after nwColour.
vec4 nwSample( sampler2D tex, vec2 uv ) {
	return mix( textureGrad( tex, uv + nwOffsetA, nwDx, nwDy ), textureGrad( tex, uv + nwOffsetB, nwDx, nwDy ), nwBlend );
}
`,x=[{chunk:`map_fragment`,from:`texture2D( map, vMapUv )`,to:`nwColour( map, vMapUv )`},{chunk:`roughnessmap_fragment`,from:`texture2D( roughnessMap, vRoughnessMapUv )`,to:`nwSample( roughnessMap, vRoughnessMapUv )`},{chunk:`normal_fragment_maps`,from:`vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz`,to:`vec3 mapN = nwSample( normalMap, vNormalMapUv ).xyz`}];function S(e,t,n,r){if(!e.includes(t))throw Error(`noRepeat: ${r} of this three.js has no "${t}"`);return e.replace(t,n)}function C(e){let t=S(e,`#include <map_pars_fragment>`,`#include <map_pars_fragment>\n${b}`,`the fragment shader`);for(let{chunk:e,from:n,to:r}of x)t=S(t,`#include <${e}>`,S(p[e],n,r,e),`the fragment shader`);return t}function w(t,n){if(!t.map)throw Error(`noRepeat: the material has no colour map`);let{metres:r,patchMetres:i,macroMetres:a,macroAmount:o}={...g,...n};for(let[e,t]of Object.entries({metres:r,patchMetres:i,macroMetres:a}))if(!(t>0))throw Error(`noRepeat: ${e} must be above zero, got ${t}`);let s=new e(r/i,r/a,o);t.onBeforeCompile=e=>{e.uniforms.nwNoise={value:y()},e.uniforms.nwNoRepeat={value:s},e.fragmentShader=C(e.fragmentShader)},t.customProgramCacheKey=()=>`nw-no-repeat`,t.needsUpdate=!0}function T(e,t){return/^z6\/floor-/.test(e)?!0:/\/ground(-|$)/.test(e)&&Math.abs(t)<.05}async function E(e,n,i=!1){if(!(e instanceof a||e instanceof t)||e.userData.concrete)return;e.userData.concrete=!0;let s=async(e,t)=>{let i=await m().loadAsync(u(e));return i.colorSpace=t?o:``,i.wrapS=i.wrapT=r,i.anisotropy=8,i.repeat.set(...n),i},[c,l]=await Promise.all([s(`concrete.jpg`,!0),i?s(`concrete_nor.jpg`,!1):void 0]);e.map=c,l&&(e.normalMap=l,e.normalScale.set(.6,.6)),e.color.multiplyScalar(1/f),e.needsUpdate=!0}function D(e,t,n,r){let i=e.getAttribute(`position`),a=e.getAttribute(`normal`),o=e.getAttribute(`uv`);if(!i||!a||!o)throw Error(`worldGroundUv: the geometry needs positions, normals and texture coordinates`);for(let e=0;e<i.count;e++)a.getY(e)<.5||o.setXY(e,(t[0]+i.getX(e))/n,-(t[2]+i.getZ(e))/r);o.needsUpdate=!0}async function O(e,t,n,i={}){let s=d[e],[c,l,f]=await Promise.all(s.files.map(async(e,i)=>{let a=await m().loadAsync(u(e));return a.colorSpace=i===0?o:``,a.wrapS=a.wrapT=r,a.repeat.set(t/s.metres,n/s.metres),a.anisotropy=8,a})),p=new a({map:c,normalMap:l,roughnessMap:f,color:0xeef1f8});return i.repeat!==`plain`&&w(p,{metres:s.metres,...i.tune}),p}export{y as a,D as i,T as n,O as r,E as t};