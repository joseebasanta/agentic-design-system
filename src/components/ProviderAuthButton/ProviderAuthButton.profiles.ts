import apple from './assets/apple.svg'
import appleWhite from './assets/apple-white.svg'
import x from './assets/x.svg'
import xWhite from './assets/x-white.svg'
import google from './assets/google.png'
import facebook from './assets/facebook.svg'
import linkedin from './assets/linkedin.svg'
import github from './assets/github.svg'
import githubWhite from './assets/github-white.svg'
import dropbox from './assets/dropbox.svg'

/** Identity profiles, not a list of providers enabled by the application. */
export const providerProfiles = {
  apple: { name: 'Apple', light: apple, dark: appleWhite, node: '180:4131', darkNode: '180:4259' },
  x: { name: 'X', light: x, dark: xWhite, node: '181:4440', darkNode: '181:4425' },
  google: { name: 'Google', light: google, dark: google, node: '181:4562' },
  facebook: { name: 'Facebook', light: facebook, dark: facebook, node: '181:4802' },
  linkedin: { name: 'LinkedIn', light: linkedin, dark: linkedin, node: '181:4934' },
  github: { name: 'GitHub', light: github, dark: githubWhite, node: '181:5114', darkNode: '181:5099' },
  dropbox: { name: 'Dropbox', light: dropbox, dark: dropbox, node: '181:5225' },
} as const

/** Supported visual identities. The application supplies the enabled subset. */
export type AuthProvider = keyof typeof providerProfiles
