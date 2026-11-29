import {defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Kind words',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    defineField({name: 'quote', title: 'Quote', type: 'text', rows: 3, description: 'No quotation marks needed, the site adds them', validation: (r) => r.required().max(280)}),
    defineField({name: 'name', title: 'Who said it', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'project', title: 'Project', type: 'string', description: 'e.g. Music video, Interview series'}),
    orderRankField({type: 'testimonial'}),
  ],
  preview: {
    select: {title: 'name', subtitle: 'quote'},
  },
})
