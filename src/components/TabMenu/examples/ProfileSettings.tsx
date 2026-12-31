import { useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { Button, Icon, TabMenu, TabMenuItem, TabPanel, Tabs, TextInput } from '@joseebasanta/agentic-design-system'

export type Profile = { name: string; title: string; email: string; phone: string; website: string }

export type ProfileSettingsProps = {
  profile: Profile
  onSave: (profile: Profile) => void
}

const fields: CSSProperties = { display: 'grid', gap: 'var(--ads-spacing-16)' }

/**
 * One form in three parts. What people type stays when they go to another part, and one button
 * saves everything. On a phone, the form goes below the menu.
 */
export function ProfileSettings({ profile, onSave }: ProfileSettingsProps) {
  const [draft, setDraft] = useState(profile)
  const field = (key: keyof Profile) => ({
    value: draft[key],
    onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [key]: event.target.value }),
  })
  function save(event: FormEvent) {
    event.preventDefault()
    onSave(draft)
  }

  return (
    <Tabs defaultValue="profile">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--ads-spacing-32)' }}>
        <TabMenu orientation="vertical" title="Your account" style={{ flex: '1 1 224px', maxInlineSize: 258 }}>
          <TabMenuItem value="profile" leadingIcon={<Icon name="user-line" />}>Profile</TabMenuItem>
          <TabMenuItem value="contact" leadingIcon={<Icon name="contacts-book-line" />}>Contact information</TabMenuItem>
          <TabMenuItem value="social" leadingIcon={<Icon name="share-line" />}>Social links</TabMenuItem>
        </TabMenu>
        <form onSubmit={save} style={{ ...fields, flex: '2 1 280px', maxInlineSize: 400 }}>
          <TabPanel value="profile">
            <div style={fields}>
              <TextInput label="Full name" autoComplete="name" {...field('name')} />
              <TextInput label="Title" autoComplete="organization-title" {...field('title')} />
            </div>
          </TabPanel>
          <TabPanel value="contact">
            <div style={fields}>
              <TextInput label="Email address" type="email" autoComplete="email" {...field('email')} />
              <TextInput label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
            </div>
          </TabPanel>
          <TabPanel value="social">
            <TextInput label="Website" autoComplete="url" {...field('website')} />
          </TabPanel>
          <div><Button type="submit">Save changes</Button></div>
        </form>
      </div>
    </Tabs>
  )
}
