import {defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'Shown in the work list, the filters and the contact form. e.g. Music videos',
      validation: (r) => r.required().max(40),
    }),
    defineField({
      name: 'kind',
      title: 'Photos or videos?',
      type: 'string',
      description: 'Used for the count next to the category, e.g. "4 photos" or "3 videos"',
      options: {list: [{title: 'Photos', value: 'photo'}, {title: 'Videos', value: 'video'}], layout: 'radio', direction: 'horizontal'},
      initialValue: 'photo',
      validation: (r) => r.required(),
    }),
    orderRankField({type: 'category'}),
  ],
  preview: {
    select: {title: 'name', kind: 'kind'},
    prepare: ({title, kind}) => ({title, subtitle: kind === 'video' ? 'Videos' : 'Photos'}),
  },
})
