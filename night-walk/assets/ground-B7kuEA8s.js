import{Hn as e,Nt as t,Rn as n,Tr as r,Yn as i,ft as a,gr as o,lr as s,pt as c,x as l}from"./three.core-CqAjJYdi.js";import{i as u,o as d,r as f}from"./materials-BkA0sB8R.js";var p={patchMetres:1.5,macroMetres:3.5,macroAmount:.12};function m(){let e=new Uint8Array(4096),t=0x9e3779b9;for(let n=0;n<e.length;n++){t=t+0x6d2b79f5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r,e[n]=((r^r>>>14)>>>0)%256}return e}var h;function g(){return h||(h=new l(m(),64,64,n,o),h.wrapS=h.wrapT=e,h.magFilter=a,h.minFilter=c,h.generateMipmaps=!0,h.anisotropy=8,h.needsUpdate=!0),h}var _=`
uniform sampler2D nwNoise;
// x: tile coordinates to index noise texels. y: tile coordinates to macro noise texels.
// z: the macro amount.
uniform vec3 nwNoRepeat;
vec2 nwDx;
vec2 nwDy;
vec2 nwOffsetA;
vec2 nwOffsetB;
float nwBlend;

// The noise with smooth steps between its texels, p in texels.
float nwSmoothNoise( vec2 p ) {
	vec2 f = fract( p );
	return texture( nwNoise, ( floor( p ) + f * f * ( 3.0 - 2.0 * f ) + 0.5 ) / 64.0 ).r;
}

// The colour fetch: picks the two offsets and the blend the other maps reuse.
vec4 nwColour( sampler2D tex, vec2 uv ) {
	nwDx = dFdx( uv );
	nwDy = dFdy( uv );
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
`,v=[{chunk:`map_fragment`,from:`texture2D( map, vMapUv )`,to:`nwColour( map, vMapUv )`},{chunk:`roughnessmap_fragment`,from:`texture2D( roughnessMap, vRoughnessMapUv )`,to:`nwSample( roughnessMap, vRoughnessMapUv )`},{chunk:`normal_fragment_maps`,from:`vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz`,to:`vec3 mapN = nwSample( normalMap, vNormalMapUv ).xyz`}];function y(e,t,n,r){if(!e.includes(t))throw Error(`noRepeat: ${r} of this three.js has no "${t}"`);return e.replace(t,n)}function b(e){let t=y(e,`#include <map_pars_fragment>`,`#include <map_pars_fragment>\n${_}`,`the fragment shader`);for(let{chunk:e,from:n,to:r}of v)t=y(t,`#include <${e}>`,y(d[e],n,r,e),`the fragment shader`);return t}function x(e,t){if(!e.map)throw Error(`noRepeat: the material has no colour map`);let{metres:n,patchMetres:i,macroMetres:a,macroAmount:o}={...p,...t};for(let[e,t]of Object.entries({metres:n,patchMetres:i,macroMetres:a}))if(!(t>0))throw Error(`noRepeat: ${e} must be above zero, got ${t}`);let s=new r(n/i,n/a,o);e.onBeforeCompile=e=>{e.uniforms.nwNoise={value:g()},e.uniforms.nwNoRepeat={value:s},e.fragmentShader=b(e.fragmentShader)},e.customProgramCacheKey=()=>`nw-no-repeat`,e.needsUpdate=!0}function S(e,t,n,r){let i=e.getAttribute(`position`),a=e.getAttribute(`normal`),o=e.getAttribute(`uv`);if(!i||!a||!o)throw Error(`worldGroundUv: the geometry needs positions, normals and texture coordinates`);for(let e=0;e<i.count;e++)a.getY(e)<.5||o.setXY(e,(t[0]+i.getX(e))/n,-(t[2]+i.getZ(e))/r);o.needsUpdate=!0}async function C(n,r,a,o={}){let c=f[n],[l,d,p]=await Promise.all(c.files.map(async(t,n)=>{let o=await new s().loadAsync(u(t));return o.colorSpace=n===0?i:``,o.wrapS=o.wrapT=e,o.repeat.set(r/c.metres,a/c.metres),o.anisotropy=8,o})),m=new t({map:l,normalMap:d,roughnessMap:p,color:0xeef1f8});return o.repeat!==`plain`&&x(m,{metres:c.metres,...o.tune}),m}export{S as n,g as r,C as t};