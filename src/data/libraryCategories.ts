export type LibraryCategoryId = 'prophets' | 'sahaba' | 'iblis'

export type LibraryCategory = {
  id: LibraryCategoryId
  title: string
  subtitle: string
  description: string
  image: string
  mark: string
  accent: string
  status: 'available' | 'coming'
}

/** Top-level shelves: people belong to their tradition, not a flat chapter list. */
export const libraryCategories: LibraryCategory[] = [
  {
    id: 'prophets',
    title: 'Prophets',
    subtitle: 'Stories revealed in the Qur’an',
    description: 'The lives and lessons of the Prophets, chapter by chapter.',
    image: 'assets/categories/prophets.webp',
    mark: '01',
    accent: '#C9A34F',
    status: 'available',
  },
  {
    id: 'sahaba',
    title: 'Sahaba',
    subtitle: 'The Prophet’s companions',
    description: 'A separate shelf for the Prophet’s companions. Stories are being prepared.',
    image: 'assets/categories/sahaba.webp',
    mark: '02',
    accent: '#8B9A7A',
    status: 'coming',
  },
  {
    id: 'iblis',
    title: 'Iblīs & the unseen',
    subtitle: 'Qur’an, authentic hadith & tafsīr',
    description: 'Six narrated chapters on the refusal, the whisper, and the way back to Allah.',
    image: 'assets/categories/unseen.webp',
    mark: '03',
    accent: '#958397',
    status: 'available',
  },
]
