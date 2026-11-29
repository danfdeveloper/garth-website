import {defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'

const VIDEO_URL = /^(https?:\/\/)(www\.)?(youtube\.com|youtu\.be|vimeo\.com|player\.vimeo\.com)\/|\.(mp4|webm|mov)(\?.*)?$/i

export const workItem = defineType({
  name: 'workItem',
  title: 'Gallery piece',
  type: 'document',
  orderings: [orderRankOrdering],
  groups: [
    {name: 'main', title: 'Main', default: true},
    {name: 'more', title: 'More details'},
  ],
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', group: 'main', validation: (r) => r.required().max(80)}),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{type: 'category'}],
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'image',
      title: 'Photo or video still',
      type: 'image',
      group: 'main',
      description: 'For a video, this is the thumbnail. Leave it empty on a YouTube video to use YouTube’s thumbnail. Click the crop icon to set the focal point.',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Describe the image', type: 'string', description: 'For screen readers and search engines, e.g. "Striker celebrating a goal in the rain"'}),
      ],
    }),
    defineField({
      name: 'video',
      title: 'Video link',
      type: 'url',
      group: 'main',
      description: 'Paste a YouTube or Vimeo link, e.g. https://vimeo.com/123456789. Leave empty for a photo.',
      validation: (r) =>
        r.custom((v) => (!v || VIDEO_URL.test(v) ? true : 'Use a YouTube or Vimeo link, or a link to an .mp4 file')),
    }),
    defineField({name: 'description', title: 'Short description', type: 'text', rows: 2, group: 'main', validation: (r) => r.max(240)}),
    defineField({name: 'year', title: 'Year', type: 'string', group: 'main', validation: (r) => r.regex(/^\d{4}$/, {name: 'year'}).error('Use a 4-digit year, e.g. 2026')}),
    defineField({
      name: 'shape',
      title: 'Frame shape',
      type: 'string',
      group: 'more',
      description: 'Leave on Automatic to use the photo’s own shape',
      options: {
        list: [
          {title: 'Automatic', value: 'auto'},
          {title: 'Widescreen 16:9', value: '16/9'},
          {title: 'Cinema 21:9', value: '21/9'},
          {title: 'Landscape 3:2', value: '3/2'},
          {title: 'Square 1:1', value: '1/1'},
          {title: 'Portrait 4:5', value: '4/5'},
          {title: 'Tall 2:3', value: '2/3'},
          {title: 'Vertical video 9:16', value: '9/16'},
        ],
      },
      initialValue: 'auto',
    }),
    defineField({name: 'client', title: 'Client or artist', type: 'string', group: 'more'}),
    defineField({name: 'role', title: 'Garth’s role', type: 'string', group: 'more', description: 'e.g. Director, DP, Editor'}),
    defineField({name: 'location', title: 'Location', type: 'string', group: 'more'}),
    defineField({
      name: 'link',
      title: 'External link',
      type: 'url',
      group: 'more',
      description: 'e.g. the full article, the release, the festival page',
    }),
    defineField({
      name: 'details',
      title: 'Other details',
      type: 'array',
      group: 'more',
      description: 'Add anything else as label and value, e.g. Camera → Sony FX3. Shown in the full-screen viewer.',
      of: [{type: 'detail'}],
    }),
    orderRankField({type: 'workItem'}),
  ],
  preview: {
    select: {title: 'title', category: 'category.name', year: 'year', media: 'image', video: 'video'},
    prepare: ({title, category, year, media, video}) => ({
      title,
      subtitle: [category, year, video ? 'Video' : null].filter(Boolean).join(' · '),
      media,
    }),
  },
})
