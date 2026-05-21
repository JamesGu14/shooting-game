import { storyData } from './story-data'

export class StoryManager {
  getStory(levelNumber: number): { title: string; description: string } | null {
    return storyData[levelNumber] ?? null
  }
}
