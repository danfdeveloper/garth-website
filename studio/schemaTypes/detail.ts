import {defineField, defineType} from 'sanity'

// A free-form "label → value" pair, e.g. "Camera → FX3".
// Lets Garth add new kinds of information without a code change.
export const detail = defineType({
  name: 'detail',
  title: 'Detail',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Label', type: 'string', description: 'e.g. Camera, Client, Award', validation: (r) => r.required()}),
    defineField({name: 'value', title: 'Value', type: 'string', description: 'e.g. Sony FX3', validation: (r) => r.required()}),
  ],
  preview: {
    select: {title: 'label', subtitle: 'value'},
  },
})
