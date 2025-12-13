// utils/clipboard.ts
import * as Clipboard from 'expo-clipboard'

/**
 * Copy the given text to the device clipboard.
 * @param text  The string you want to copy.
 * @returns Promise<void>
 */
export async function copyToClipboard(text: string): Promise<void> {
  try {
    await Clipboard.setStringAsync(text)
    console.log('Copied to clipboard:', text)
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
  }
}
