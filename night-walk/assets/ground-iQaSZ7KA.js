import{C as e,Lt as t,Nr as n,Un as r,_t as i,er as a,gr as o,gt as s,qn as c,wr as l}from"./three.core-DUTWXZjt.js";import{i as u,o as d,r as f}from"./materials-BKJ7otrw.js";var p=1.6,m={patchMetres:1.5,macroMetres:3.5,macroAmount:.12};function h(){let e=new Uint8Array(4096),t=0x9e3779b9;for(let n=0;n<e.length;n++){t=t+0x6d2b79f5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r,e[n]=((r^r>>>14)>>>0)%256}return e}var g;function _(){return g||(g=new e(h(),64,64,r,l),g.wrapS=g.wrapT=c,g.magFilter=s,g.minFilter=i,g.generateMipmaps=!0,g.anisotropy=8,g.needsUpdate=!0),g}var v=`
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
	nwDx = dFdx( uv ) * ${p.toFixed(2)};
	nwDy = dFdy( uv ) * ${p.toFixed(2)};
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
`,y=[{chunk:`map_fragment`,from:`texture2D( map, vMapUv )`,to:`nwColour( map, vMapUv )`},{chunk:`roughnessmap_fragment`,from:`texture2D( roughnessMap, vRoughnessMapUv )`,to:`nwSample( roughnessMap, vRoughnessMapUv )`},{chunk:`normal_fragment_maps`,from:`vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz`,to:`vec3 mapN = nwSample( normalMap, vNormalMapUv ).xyz`}];function b(e,t,n,r){if(!e.includes(t))throw Error(`noRepeat: ${r} of this three.js has no "${t}"`);return e.replace(t,n)}function x(e){let t=b(e,`#include <map_pars_fragment>`,`#include <map_pars_fragment>\n${v}`,`the fragment shader`);for(let{chunk:e,from:n,to:r}of y)t=b(t,`#include <${e}>`,b(d[e],n,r,e),`the fragment shader`);return t}function S(e,t){if(!e.map)throw Error(`noRepeat: the material has no colour map`);let{metres:r,patchMetres:i,macroMetres:a,macroAmount:o}={...m,...t};for(let[e,t]of Object.entries({metres:r,patchMetres:i,macroMetres:a}))if(!(t>0))throw Error(`noRepeat: ${e} must be above zero, got ${t}`);let s=new n(r/i,r/a,o);e.onBeforeCompile=e=>{e.uniforms.nwNoise={value:_()},e.uniforms.nwNoRepeat={value:s},e.fragmentShader=x(e.fragmentShader)},e.customProgramCacheKey=()=>`nw-no-repeat`,e.needsUpdate=!0}function C(e,t){return/^z6\/floor-/.test(e)?!0:/\/ground(-|$)/.test(e)&&Math.abs(t)<.05}function w(e,t,n,r){let i=e.getAttribute(`position`),a=e.getAttribute(`normal`),o=e.getAttribute(`uv`);if(!i||!a||!o)throw Error(`worldGroundUv: the geometry needs positions, normals and texture coordinates`);for(let e=0;e<i.count;e++)a.getY(e)<.5||o.setXY(e,(t[0]+i.getX(e))/n,-(t[2]+i.getZ(e))/r);o.needsUpdate=!0}async function T(e,n,r,i={}){let s=f[e],[l,d,p]=await Promise.all(s.files.map(async(e,t)=>{let i=await new o().loadAsync(u(e));return i.colorSpace=t===0?a:``,i.wrapS=i.wrapT=c,i.repeat.set(n/s.metres,r/s.metres),i.anisotropy=8,i})),m=new t({map:l,normalMap:d,roughnessMap:p,color:0xeef1f8});return i.repeat!==`plain`&&S(m,{metres:s.metres,...i.tune}),m}export{_ as i,T as n,w as r,C as t};