import{Er as e,Kt as t,Qn as n,Tr as r,c as i,f as a,l as o,wr as s}from"./three.core-CqAjJYdi.js";var c={height:5},l=`
uniform vec3 nwFogNear;
uniform vec3 nwFogMid;
uniform vec3 nwFogFar;
uniform vec3 nwFogDensity;
uniform float nwFogHeight;
uniform float nwFogStart;
// Step 4.4: lamps lighting the haze. xyz where the lamp is, w 1 for a lamp and 0 for an empty slot.
uniform vec4 nwLampAt[4];
uniform vec3 nwLampColour[4];
// How much light the haze scatters toward the eye, per metre; 0 switches it off.
uniform float nwLampHaze;
// The light the haze between the eye and a point scatters toward the eye from the lamps: a point
// light's 1 / d^2 summed along the sight line, which has a closed form (the atan pair). Not shadowed.
vec3 nwLampAir(vec3 world, vec3 eye) {
  if (nwLampHaze <= 0.0) return vec3(0.0);
  vec3 v = world - eye;
  float len = length(v);
  vec3 dir = v / max(len, 1e-4);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 p = nwLampAt[i].xyz - eye;
    float along = dot(p, dir);
    // Never closer than a lamp's own globe, so the sum stays finite through it.
    float h = max(length(p - dir * along), 0.3);
    // The exp keeps the glow round the lamp: in the video a lamp lights the snow falling near it,
    // not the whole sky, as thin haze with no extinction would.
    sum += nwLampColour[i] * nwLampAt[i].w * (atan((len - along) / h) + atan(along / h)) / h * exp(-h / ${2.5.toFixed(1)});
  }
  return sum * nwLampHaze;
}
// x: what is left of the surface's own light. yzw: the fog's light in front of it.
vec4 nwFogLayers(vec3 world, vec3 eye) {
  vec3 v = world - eye;
  float d = length(v);
  float fall = v.y / nwFogHeight;
  float column = abs(fall) < 1e-3 ? 1.0 : (1.0 - exp(-fall)) / fall;
  float far = exp(-pow(max(d - nwFogStart, 0.0) * nwFogDensity.z, 2.0));
  float mid = exp(-nwFogDensity.y * exp(-eye.y / nwFogHeight) * d * column);
  float near = exp(-d * nwFogDensity.x);
  vec3 light = nwFogFar * (1.0 - far);
  light = light * mid + nwFogMid * (1.0 - mid);
  light = light * near + nwFogNear * (1.0 - near);
  return vec4(far * mid * near, light);
}
vec3 nwFog(vec3 color, vec3 world, vec3 eye) {
  vec4 f = nwFogLayers(world, eye);
  return color * f.x + f.yzw + nwLampAir(world, eye);
}
`;function u(){return{nwFogNear:{value:new a},nwFogMid:{value:new a},nwFogFar:{value:new a},nwFogDensity:{value:new r},nwFogHeight:{value:c.height},nwFogStart:{value:0},nwStars:{value:0},nwZenith:{value:new a},nwLampAt:{value:Array.from({length:4},()=>new e)},nwLampColour:{value:Array.from({length:4},()=>new a)},nwLampHaze:{value:0}}}var d={count:9e3,box:[44,20,44],lift:6,fall:[.75,.7],wind:[.35,.12],radius:[.007,.012],maxLights:20,maxRooms:24};function f(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function p(e,c,u){if(c.length>d.maxLights)throw Error(`snow: ${c.length} lamps, the shader takes ${d.maxLights}`);if(u.length>d.maxRooms)throw Error(`snow: ${u.length} indoor rooms, the shader takes ${d.maxRooms}`);let p=f(20261208),m=new Float32Array(d.count*3),h=new Float32Array(d.count*3);for(let e=0;e<d.count*3;e++)m[e]=p(),h[e]=p();let g=new o;g.setAttribute(`position`,new i(m,3)),g.setAttribute(`seed`,new i(h,3));let _=(e,t,n)=>[...e,...Array(t-e.length).fill(n)],v={...e,uTime:{value:0},uBox:{value:new r(...d.box)},uLift:{value:d.lift},uFall:{value:new s(...d.fall)},uWind:{value:new s(...d.wind)},uRadius:{value:new s(...d.radius)},uPixels:{value:693},uSkyLight:{value:new a},uLightAt:{value:_(c.map(e=>new r(...e.at)),d.maxLights,new r)},uLightColor:{value:_(c.map(e=>e.color),d.maxLights,new a(0))},uLightReach:{value:_(c.map(e=>e.reach),d.maxLights,1)},uLights:{value:c.length},uRoomMin:{value:_(u.map(e=>new r(...e.min)),d.maxRooms,new r)},uRoomMax:{value:_(u.map(e=>new r(...e.max)),d.maxRooms,new r)},uRooms:{value:u.length}},y=new n({name:`nw-snow`,uniforms:v,vertexShader:`
      ${l}
      attribute vec3 seed;
      uniform float uTime;
      uniform vec3 uBox;
      uniform float uLift;
      uniform vec2 uFall;
      uniform vec2 uWind;
      uniform vec2 uRadius;
      uniform float uPixels;
      uniform vec3 uSkyLight;
      uniform vec3 uLightAt[${d.maxLights}];
      uniform vec3 uLightColor[${d.maxLights}];
      uniform float uLightReach[${d.maxLights}];
      uniform int uLights;
      uniform vec3 uRoomMin[${d.maxRooms}];
      uniform vec3 uRoomMax[${d.maxRooms}];
      uniform int uRooms;
      varying vec4 vColor;
      void main() {
        // Where the flake is in its own endless fall, then wrapped into the box round the eye.
        vec3 p = position * uBox;
        p.y -= uTime * (uFall.x + uFall.y * seed.x);
        p.x += uTime * uWind.x + sin(uTime * 0.7 + seed.y * 6.283) * 0.22;
        p.z += uTime * uWind.y + cos(uTime * 0.53 + seed.y * 9.1) * 0.22;
        vec3 middle = cameraPosition + vec3(0.0, uLift, 0.0);
        vec3 world = middle + mod(p - middle + uBox * 0.5, uBox) - uBox * 0.5;

        bool inside = false;
        for (int i = 0; i < ${d.maxRooms}; i++) {
          if (i >= uRooms) break;
          if (all(greaterThan(world, uRoomMin[i])) && all(lessThan(world, uRoomMax[i]))) inside = true;
        }

        vec4 view = viewMatrix * vec4(world, 1.0);
        float dist = -view.z;
        float size = uPixels * 2.0 * (uRadius.x + uRadius.y * seed.z) / max(dist, 0.05);
        gl_PointSize = clamp(size, 1.6, 26.0);
        gl_Position = inside ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;

        vec3 light = uSkyLight;
        for (int i = 0; i < ${d.maxLights}; i++) {
          if (i >= uLights) break;
          vec3 to = world - uLightAt[i];
          light += uLightColor[i] / (1.0 + dot(to, to) / (uLightReach[i] * uLightReach[i]));
        }
        // A flake smaller than the smallest point fades instead of shrinking; one right at the
        // eye fades out, and a big near one is soft, like a flake out of focus.
        float small = clamp(size / 1.6, 0.0, 1.0);
        float alpha = small * small * smoothstep(0.3, 1.2, dist) * mix(0.9, 0.4, smoothstep(5.0, 26.0, size));
        // The edge of the box: fade, so flakes never pop in.
        vec3 edge = abs(world - middle) / (uBox * 0.5);
        alpha *= smoothstep(1.0, 0.85, max(edge.x, max(edge.y, edge.z)));
        vColor = vec4(nwFog(light, world, cameraPosition), alpha);
      }`,fragmentShader:`
      varying vec4 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(1.0, 0.35, r));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1}),b=new t(g,y);return b.name=`snow`,b.frustumCulled=!1,b.renderOrder=3,{points:b,count:d.count,setSkyLight(e){v.uSkyLight.value.setRGB(...e)},update(e,t,n){v.uTime.value=t,v.uPixels.value=n/(2*Math.tan(e.fov*Math.PI/360))}}}export{u as i,p as n,l as r,d as t};