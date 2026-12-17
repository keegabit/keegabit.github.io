import { GLTFLoader, Program, type OGLRenderingContext } from 'ogl'

// The mesh has flat normals and one 768 × 512 texture atlas. Keep the facets
// visible and let the curved CRT emit its own light.
const vertex = `
  attribute vec3 position, normal;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix, projectionMatrix;
  uniform mat3 normalMatrix;
  varying vec2 texel;
  varying vec3 face;
  void main() {
    face = normalize(normalMatrix * normal);
    texel = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const fragment = `
  precision highp float;
  uniform sampler2D paint;
  uniform float night, time, highlight;
  varying vec2 texel;
  varying vec3 face;
  void main() {
    vec3 n = normalize(face);
    vec3 color = texture2D(paint, texel).rgb;
    float key = dot(n, normalize(vec3(-.48 + .24 * sin(time * .7), .76, .65)));
    float edge = 1. - max(n.z, 0.);
    vec3 lit = color * (.87 + .30 * key);
    lit += vec3(.15, .14, .10) * pow(max(key, 0.), 8.);
    lit += vec3(.06, .10, .13) * edge;
    vec3 rim = vec3(.23,.56,.79) * max(-n.x,0.) + vec3(.89,.48,.13) * max(n.x,0.);
    lit = lit * (1. - .14 * night) + rim * (.15 + .09 * night) * edge;
    // A little channel separation in the glass, confined to the TV screen.
    if (texel.x >= .25 && texel.x < .33333 && texel.y >= .15625 && texel.y < .28125) {
      vec2 shift = (texel - vec2(.29167, .21875)) * .028;
      color.r = mix(color.r, texture2D(paint, texel + shift).r, .4);
      color.b = mix(color.b, texture2D(paint, texel - shift).b, .4);
      lit = color * (1.15 + .12 * night + .023 * sin(time * 45.)) + vec3(.1, .18, .3) * edge;
    }
    gl_FragColor = vec4(lit + highlight * vec3(.13,.22,.11) * (.55 + edge), 1.);
  }
`


export async function loadProps(gl: OGLRenderingContext, file: string) {
  const model = await GLTFLoader.load(gl, '/projects/' + file + '.glb')
  const atlas = model.images[0] as HTMLImageElement
  try { await atlas.decode() }
  finally { URL.revokeObjectURL(atlas.src) }
  const theme = () => document.documentElement.dataset.theme === 'dark' ? 1 : 0
  const night = { value: theme() }
  let last = 0
  const time = { value: 0 }
  const highlight = { value: 0 }
  const program = new Program(gl, { vertex, fragment, cullFace: null, uniforms: { paint: { value: model.textures[0] }, night, time, highlight } })
  const updateLight = (seconds: number) => {
    time.value = seconds
    night.value += (theme() - night.value) * (1 - Math.exp(-8 * (seconds - last)))
    last = seconds
  }
  return { meshes: model.meshes, updateLight, program, highlight }
}
