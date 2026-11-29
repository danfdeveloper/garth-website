import {defineArrayMember, defineField, defineType} from 'sanity'

const imageWithAlt = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'image',
    description,
    options: {hotspot: true},
    fields: [defineField({name: 'alt', title: 'Describe the image', type: 'string'})],
  })

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Top of page', default: true},
    {name: 'about', title: 'About'},
    {name: 'contact', title: 'Contact'},
  ],
  fields: [
    // Top of page
    defineField({name: 'tagline', title: 'Small line above the name', type: 'string', group: 'hero', description: 'e.g. Sports photography & film · Manchester'}),
    defineField({name: 'statement', title: 'Statement under the name', type: 'text', rows: 2, group: 'hero', validation: (r) => r.max(160)}),
    {...imageWithAlt('heroImage', 'Main photo', 'The big image at the top. Portrait shape (4:5) works best.'), group: 'hero'},
    defineField({name: 'heroCaption', title: 'Main photo caption', type: 'string', group: 'hero', description: 'e.g. Derby day, 2026'}),
    defineField({name: 'workIntro', title: 'Intro above the work list', type: 'text', rows: 2, group: 'hero'}),

    // About
    defineField({name: 'aboutHeading', title: 'Heading', type: 'string', group: 'about', initialValue: 'Hi, I’m Garth'}),
    defineField({name: 'about', title: 'About text', type: 'text', rows: 8, group: 'about', description: 'Leave a blank line between paragraphs'}),
    {...imageWithAlt('portrait', 'Portrait'), group: 'about'},
    defineField({name: 'portraitCaption', title: 'Portrait caption', type: 'string', group: 'about'}),
    defineField({
      name: 'facts',
      title: 'Quick facts',
      type: 'array',
      group: 'about',
      description: 'e.g. Based in → Manchester, Usually carrying → Sony FX3',
      of: [defineArrayMember({type: 'detail'})],
      validation: (r) => r.max(6),
    }),
    defineField({
      name: 'bts',
      title: 'Behind-the-scenes strip',
      type: 'array',
      group: 'about',
      description: 'Up to 4 small landscape images',
      of: [defineArrayMember({type: 'image', options: {hotspot: true}, fields: [defineField({name: 'alt', title: 'Describe the image', type: 'string'})]})],
      validation: (r) => r.max(4),
    }),

    // Contact
    defineField({name: 'email', title: 'Email', type: 'string', group: 'contact', validation: (r) => r.email()}),
    defineField({name: 'instagram', title: 'Instagram link', type: 'url', group: 'contact'}),
    defineField({name: 'linkedin', title: 'LinkedIn link', type: 'url', group: 'contact'}),
    defineField({name: 'youtube', title: 'YouTube or Vimeo channel link', type: 'url', group: 'contact'}),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
