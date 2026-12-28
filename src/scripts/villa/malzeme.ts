/* Işık önceden hesaplandı (Blender Cycles). Üç katman var: gün ışığı, lambalar ve gökyüzü.
   Her karede bu üç katman istenen oranda karıştırılır; böylece telefonda bile gerçek zamanlı gölge hesabı gerekmez. */
import { Color, DoubleSide, MeshStandardMaterial, ShaderMaterial, Vector3, type Texture } from 'three';

export const ortak = {
  uGun: { value: new Color(1, 1, 1) }, uLamba: { value: new Color(0.2, 0.2, 0.2) }, uGok: { value: new Color(0, 0, 0) },
  uYansi: { value: 1 }, uZaman: { value: 0 }, uAksam: { value: 0 }, uGece: { value: 0 },
  uGunduzGok: { value: null as Texture | null }, uAksamGok: { value: null as Texture | null }, uGunes: { value: new Vector3(-0.552, 0.552, 0.624) },
};
/** Işık haritaları karekök alınarak saklanır; en parlak değer bu sayılardır (ver.py ile aynı). */
const EN = '#define EN_GUN 2.2\n#define EN_LAMBA 3.0\n';
export interface IsikHaritasi { gun: Texture; lamba: Texture; gok: Texture }

export function isikli(m: MeshStandardMaterial, harita: IsikHaritasi | null) {
  const ad = m.name, ampul = ad === 'ampul', abajur = ad === 'abajur', havuz = ad === 'havuz', opal = ad.startsWith('opal'), ayna = ad === 'ayna';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ortak, harita ? { tGun: { value: harita.gun }, tLamba: { value: harita.lamba }, tGok: { value: harita.gok } } : {});
    const bas = harita ? '#define HARITA\nvarying vec2 vIsik;\n' : 'varying vec4 vGun; varying vec3 vLamba;\n';
    s.vertexShader = bas + 'varying vec3 vYer;\n' + (harita ? '#ifndef USE_UV1\nattribute vec2 uv1;\n#endif\n' : 'attribute vec4 _gun; attribute vec4 _lamba;\n')
      + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${harita ? 'vIsik = uv1;' : 'vGun = _gun; vLamba = _lamba.rgb;'}`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 yerK = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nyerK = instanceMatrix * yerK;\n#endif\nvYer = (modelMatrix * yerK).xyz;');
    s.fragmentShader = EN + bas + `varying vec3 vYer; uniform vec3 uGun, uLamba, uGok, uGunes; uniform float uYansi, uZaman;
      ${harita ? 'uniform sampler2D tGun, tLamba, tGok;' : ''}
      ${havuz ? 'float kostik(vec2 p){ float t = uZaman * .5; mat2 d = mat2(.8,.6,-.6,.8); float k = 0.; for (int i = 0; i < 3; i++) { p = d * p * 1.25 + vec2(t * .3, -t * .22); vec2 q = p + .55 * sin(p.yx * 1.7 + t + float(i)); k = max(k, 1. - abs(sin(q.x) + sin(q.y)) * .9); } return pow(max(k, 0.), 3.); }' : ''}
      ` + s.fragmentShader
      .replace('#include <lights_fragment_maps>', `
        ${harita ? 'vec3 hG = texture2D(tGun, vIsik).rgb, hL = texture2D(tLamba, vIsik).rgb; float hK = texture2D(tGok, vIsik).r;' : 'vec3 hG = vGun.rgb, hL = vLamba; float hK = vGun.a;'}
        vec3 gunIsik = hG * hG * EN_GUN * uGun;
        vec3 isik = gunIsik + hL * hL * EN_LAMBA * uLamba + hK * hK * uGok;
        ${havuz ? 'isik += (gunIsik * 1.3 + hL * hL * uLamba * 2.) * kostik(vYer.xz * 1.5 + vYer.y);' : ''}
        ${opal ? 'isik = (uGun * .34 + uGok * .5 + uLamba * vec3(1.05, .80, .54)) * (.78 + .22 * geometryNormal.y);' : ''}
        ${ayna ? 'isik = (uGun * .30 + uGok * .4 + uLamba * vec3(.62, .52, .41)) * (.72 + .28 * sin(vYer.y * 2.1 + vYer.z + vYer.x * .7));' : ''}
        #ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 yonG = normalize((viewMatrix * vec4(uGunes, 0.)).xyz + nonPerturbedNormal);
          isik *= clamp(1. + (dot(geometryNormal, yonG) - dot(nonPerturbedNormal, yonG)) * 1.6, .35, 1.7);
        #endif
        irradiance += isik * PI;
        #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
          float acik = clamp(dot(isik, vec3(.3, .6, .1)) * 1.4, 0., 1.);
          radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * uYansi * mix(.12, 1., acik * acik);
        #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${ampul ? 'totalEmissiveRadiance += vec3(1., .74, .46) * (uLamba.r * 5.);' : ''}${abajur ? 'totalEmissiveRadiance += vec3(1., .66, .36) * uLamba.r * .9;' : ''}`);
  };
  m.customProgramCacheKey = () => `villa-${harita ? 'h' : 'k'}-${ampul ? 'a' : abajur ? 'b' : havuz ? 's' : opal ? 'o' : ayna ? 'y' : ''}`;
  return m;
}

const GOK = `uniform sampler2D uGunduzGok, uAksamGok; uniform float uAksam, uGece;
  vec3 gokRengi(vec3 d) {
    vec2 k = vec2(atan(d.z, d.x) * .1591549 + .5, clamp(asin(clamp(d.y, -1., 1.)) * .6366198, .004, .996));
    vec3 a = textureLod(uGunduzGok, vec2(fract(k.x - .27), k.y), 0.).rgb, b = textureLod(uAksamGok, vec2(fract(k.x + .39), k.y), 0.).rgb;
    a = pow(a, vec3(2.2)) * 1.25; a = mix(a, vec3(.60, .76, .94), pow(1. - clamp(d.y, 0., 1.), 7.) * .75); b = pow(b, vec3(2.2));
    vec3 g = mix(vec3(.012, .012, .03), vec3(.05, .032, .05), pow(1. - clamp(d.y, 0., 1.), 4.));
    return mix(mix(a, b, uAksam), g, uGece);
  }`;

export const gokMalzeme = () => new ShaderMaterial({
  uniforms: ortak, side: DoubleSide, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
  fragmentShader: `${GOK}
    varying vec3 vD;
    float ras(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec3 d = normalize(vD); vec3 c = gokRengi(d);
      if (uGece > .01 && d.y > .02) { vec2 h = vec2(atan(d.z, d.x) * 60., d.y * 95.); vec2 n = floor(h); float r = ras(n); vec2 o = vec2(ras(n + 3.), ras(n + 7.)) * .6 + .2; c += step(.965, r) * smoothstep(.13, .0, length(h - n - o)) * uGece * (.3 + .7 * ras(n + 11.)) * smoothstep(.02, .25, d.y); }
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (ras(gl_FragCoord.xy) - .5) / 160.; // geçişte basamak görünmesin
    }`,
});

/** icerde: kameranın evin içinde olduğunu anlatan GLSL koşulu */
export const camMalzeme = (icerde = 'cameraPosition.x > -7.8 && cameraPosition.x < 9.6 && cameraPosition.z < 1.6 && cameraPosition.z > -9.8') => new ShaderMaterial({
  uniforms: ortak, side: DoubleSide, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vP, vN; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `${GOK}
    varying vec3 vP, vN;
    void main() {
      vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
      float f = .045 + .955 * pow(1. - max(dot(n, v), 0.), 5.); vec3 r = reflect(-v, n);
      vec3 c = r.y > 0. ? gokRengi(r) : gokRengi(vec3(r.x, .02, r.z)) * .35;
      bool ic = ${icerde};
      f *= ic ? .18 : 1.; f = min(f * 1.25, .85);
      gl_FragColor = vec4(c, f + .03);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

export const suMalzeme = () => new ShaderMaterial({
  uniforms: ortak, side: DoubleSide, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `${GOK}
    varying vec3 vP; uniform float uZaman; uniform vec3 uGunes, uLamba, uGun;
    vec2 dalga(vec2 p) { vec2 g = vec2(0.); float a = .5, t = uZaman; vec2 k = vec2(1.3, .7); for (int i = 0; i < 6; i++) { float f = dot(p, k) + t * (1. + float(i) * .22); g += k * cos(f + .6 * sin(dot(p, k.yx) * .7 + t * .4)) * a; a *= .62; k = mat2(.7, .72, -.72, .7) * k * 1.55; } return g; }
    void main() {
      vec3 v = normalize(cameraPosition - vP); vec2 g = dalga(vP.xz * 1.1) * .035; vec3 n = normalize(vec3(-g.x, 1., -g.y));
      float f = .02 + .98 * pow(1. - max(dot(n, v), 0.), 5.); vec3 r = reflect(-v, n); r.y = abs(r.y);
      vec3 yan = gokRengi(r) * (1. + .3 * uAksam); float p = pow(max(dot(r, normalize(uGunes)), 0.), 700.) * 14. * uGun.r;
      vec3 govde = vec3(.02, .22, .25) * (uGun.r * .9 + .1) + vec3(.01, .16, .18) * uLamba.r * .5;
      float o = mix(.32, 1., f);
      gl_FragColor = vec4((govde * (1. - f) * .32 + yan * f) / o + p, o);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
