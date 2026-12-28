export type CardType = 'taunt'
export type CardAbility = 'charge' | 'ward' | 'lifesteal' | 'venom'

export interface CatalogCard {
  catalogId: number
  name: string
  mana: number
  health: number
  attack: number
  type?: CardType
  ability?: CardAbility
  imageUrl: string
}

export const CARDS: CatalogCard[] = [
  { catalogId: 1, name: 'HTML', mana: 1, attack: 1, health: 1, ability: 'ward', imageUrl: '/assets/cards/html.png' },
  { catalogId: 2, name: 'CSS', mana: 1, attack: 1, health: 2, imageUrl: '/assets/cards/css.png' },
  { catalogId: 3, name: 'Tailwind CSS', mana: 1, attack: 2, health: 1, ability: 'charge', imageUrl: '/assets/cards/tailwind.png' },
  { catalogId: 4, name: 'Webpack', mana: 2, attack: 2, health: 2, ability: 'venom', imageUrl: '/assets/cards/webpack.png' },
  { catalogId: 5, name: 'JavaScript', mana: 2, attack: 3, health: 2, ability: 'venom', imageUrl: '/assets/cards/js.png' },
  { catalogId: 6, name: 'Vs Code', mana: 2, attack: 2, health: 4, imageUrl: '/assets/cards/vs-code.png' },
  { catalogId: 7, name: 'Webstorm', mana: 2, attack: 3, health: 3, imageUrl: '/assets/cards/webstorm.png' },
  { catalogId: 8, name: 'Node.js', mana: 3, attack: 3, health: 4, ability: 'lifesteal', imageUrl: '/assets/cards/node.png' },
  { catalogId: 9, name: 'Redux', mana: 3, attack: 5, health: 2, imageUrl: '/assets/cards/redux.png' },
  { catalogId: 10, name: 'Svelte', mana: 3, attack: 4, health: 3, ability: 'charge', imageUrl: '/assets/cards/svelte.png' },
  { catalogId: 11, name: 'Vue', mana: 3, attack: 1, health: 6, type: 'taunt', imageUrl: '/assets/cards/vue.png' },
  { catalogId: 12, name: 'React', mana: 3, attack: 2, health: 5, type: 'taunt', imageUrl: '/assets/cards/react.png' },
  { catalogId: 13, name: 'Nginx', mana: 4, attack: 5, health: 4, imageUrl: '/assets/cards/nginx.png' },
  { catalogId: 14, name: 'Gatsby', mana: 4, attack: 4, health: 5, imageUrl: '/assets/cards/gatsby.png' },
  { catalogId: 15, name: 'Astro', mana: 4, attack: 6, health: 3, imageUrl: '/assets/cards/astro.png' },
  { catalogId: 16, name: 'Nuxt.js', mana: 4, attack: 3, health: 6, type: 'taunt', imageUrl: '/assets/cards/nuxt.png' },
  { catalogId: 17, name: 'TypeScript', mana: 5, attack: 6, health: 4, ability: 'ward', imageUrl: '/assets/cards/ts.png' },
  { catalogId: 18, name: 'Next.js', mana: 5, attack: 7, health: 3, imageUrl: '/assets/cards/next.png' },
  { catalogId: 19, name: 'Prisma', mana: 5, attack: 4, health: 7, type: 'taunt', imageUrl: '/assets/cards/prisma.png' },
  { catalogId: 20, name: 'Nest.js', mana: 5, attack: 5, health: 5, ability: 'ward', imageUrl: '/assets/cards/nest-js.png' },
  { catalogId: 21, name: 'Three js', mana: 6, attack: 8, health: 3, imageUrl: '/assets/cards/three-js.png' },
  { catalogId: 22, name: 'Bootstrap', mana: 6, attack: 5, health: 7, ability: 'lifesteal', imageUrl: '/assets/cards/bootstrap.png' },
  { catalogId: 23, name: 'SCSS', mana: 5, attack: 4, health: 8, type: 'taunt', imageUrl: '/assets/cards/scss.png' },
  { catalogId: 24, name: 'Gulp', mana: 5, attack: 6, health: 5, imageUrl: '/assets/cards/gulp.png' },
  { catalogId: 25, name: 'Backbone.js', mana: 6, attack: 7, health: 5, type: 'taunt', imageUrl: '/assets/cards/backbone.png' },
  { catalogId: 26, name: 'Foundation', mana: 5, attack: 3, health: 9, type: 'taunt', imageUrl: '/assets/cards/foundation.png' },
  { catalogId: 27, name: 'Ember.js', mana: 6, attack: 5, health: 9, type: 'taunt', imageUrl: '/assets/cards/ember.png' },
  { catalogId: 28, name: 'Alpine.js', mana: 3, attack: 6, health: 4, imageUrl: '/assets/cards/alpine.png' },
  { catalogId: 29, name: 'D3.js', mana: 3, attack: 2, health: 8, type: 'taunt', imageUrl: '/assets/cards/d3.png' },
  { catalogId: 30, name: 'Preact', mana: 2, attack: 4, health: 1, ability: 'charge', imageUrl: '/assets/cards/preact.png' },
  { catalogId: 31, name: 'Electron', mana: 2, attack: 5, health: 2, type: 'taunt', imageUrl: '/assets/cards/electron.png' },
  { catalogId: 32, name: 'Lit', mana: 2, attack: 3, health: 5, imageUrl: '/assets/cards/lit.png' },
  { catalogId: 33, name: 'Vite', mana: 2, attack: 4, health: 3, imageUrl: '/assets/cards/vite.png' },
  { catalogId: 34, name: 'Stencil', mana: 2, attack: 3, health: 6, type: 'taunt', imageUrl: '/assets/cards/stencil.png' },
  { catalogId: 35, name: 'Storybook', mana: 2, attack: 5, health: 3, imageUrl: '/assets/cards/storybook.png' },
  { catalogId: 36, name: 'Grunt', mana: 2, attack: 1, health: 7, type: 'taunt', imageUrl: '/assets/cards/grunt.png' },
  { catalogId: 37, name: 'Handlebars', mana: 2, attack: 2, health: 1, ability: 'venom', imageUrl: '/assets/cards/handlebars.png' },
  { catalogId: 38, name: 'Firebase', mana: 2, attack: 4, health: 5, imageUrl: '/assets/cards/firebase.png' },
  { catalogId: 39, name: 'GraphQL', mana: 2, attack: 2, health: 3, type: 'taunt', imageUrl: '/assets/cards/graphQL.png' },
  { catalogId: 40, name: 'Zustand', mana: 2, attack: 1, health: 3, ability: 'lifesteal', imageUrl: '/assets/cards/zustand.png' },
  { catalogId: 41, name: 'WordPress', mana: 2, attack: 3, health: 1, imageUrl: '/assets/cards/wp.png' },
  { catalogId: 42, name: 'MobX', mana: 2, attack: 1, health: 4, type: 'taunt', imageUrl: '/assets/cards/mobX.png' },
  { catalogId: 43, name: 'PHP', mana: 2, attack: 1, health: 8, type: 'taunt', imageUrl: '/assets/cards/php.png' },
  { catalogId: 44, name: 'ChatGPT', mana: 5, attack: 5, health: 6, ability: 'ward', imageUrl: '/assets/cards/chatgpt.png' },
  { catalogId: 45, name: 'Claude', mana: 4, attack: 4, health: 5, ability: 'lifesteal', imageUrl: '/assets/cards/claude.png' },
  { catalogId: 46, name: 'Midjourney', mana: 4, attack: 6, health: 3, ability: 'charge', imageUrl: '/assets/cards/midjourney.png' },
  { catalogId: 47, name: 'Gemini', mana: 6, attack: 7, health: 6, ability: 'ward', imageUrl: '/assets/cards/gemini.png' },
  { catalogId: 48, name: 'DeepSeek', mana: 3, attack: 4, health: 3, ability: 'venom', imageUrl: '/assets/cards/deepseek.png' },
  { catalogId: 49, name: 'Docker', mana: 4, attack: 3, health: 7, type: 'taunt', imageUrl: '/assets/cards/docker.png' },
  { catalogId: 50, name: 'Python', mana: 3, attack: 3, health: 4, ability: 'venom', imageUrl: '/assets/cards/python.png' },
  { catalogId: 51, name: 'Git', mana: 1, attack: 1, health: 2, ability: 'charge', imageUrl: '/assets/cards/git.png' },
]
