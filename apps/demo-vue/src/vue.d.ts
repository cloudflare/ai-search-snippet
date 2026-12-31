// `vue-tsc` reads the real types. This is for `vp check`, which cannot.
declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent;
  export default component;
}
