import { expect, type Locator, type Page } from '@playwright/test';

export class TodoPage {
  readonly page: Page;
  readonly newTodoInput: Locator;
  readonly todoItems: Locator;
  readonly todoCount: Locator;
  readonly toggleAll: Locator;
  readonly clearCompletedButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.todoCount = page.getByTestId('todo-count');
    this.toggleAll = page.getByLabel('Mark all as complete');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
  }

  async goto(): Promise<void> {
    await this.page.goto('./');
    await expect(this.newTodoInput).toBeVisible();
  }

  async addTodo(title: string): Promise<void> {
    await this.newTodoInput.fill(title);
    await this.newTodoInput.press('Enter');
  }

  async addTodos(titles: string[]): Promise<void> {
    for (const title of titles) {
      await this.addTodo(title);
    }
  }

  itemByTitle(title: string): Locator {
    return this.todoItems.filter({ hasText: title });
  }

  async completeTodo(title: string): Promise<void> {
    await this.itemByTitle(title).getByRole('checkbox', { name: 'Toggle Todo' }).check();
  }

  async deleteTodo(title: string): Promise<void> {
    const item = this.itemByTitle(title);
    // The delete button is only shown on hover.
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  /** Double-clicks a todo's label and returns the edit textbox. */
  async startEditing(title: string): Promise<Locator> {
    await this.itemByTitle(title).getByTestId('todo-title').dblclick();
    return this.page.getByTestId('todo-item').getByRole('textbox', { name: 'Edit' });
  }

  async editTodo(title: string, newTitle: string): Promise<void> {
    const input = await this.startEditing(title);
    await input.fill(newTitle);
    await input.press('Enter');
  }

  async filterBy(filter: 'All' | 'Active' | 'Completed'): Promise<void> {
    await this.page.getByRole('link', { name: filter, exact: true }).click();
  }

  async clearCompleted(): Promise<void> {
    await this.clearCompletedButton.click();
  }

  async expectTodoTitles(titles: string[]): Promise<void> {
    await expect(this.todoItems).toHaveText(titles);
  }

  async expectTodoCompleted(title: string): Promise<void> {
    await expect(this.itemByTitle(title)).toHaveClass(/completed/);
    await expect(this.itemByTitle(title).getByRole('checkbox', { name: 'Toggle Todo' })).toBeChecked();
  }

  async expectRemainingCount(count: number): Promise<void> {
    await expect(this.todoCount).toHaveText(`${count} ${count === 1 ? 'item' : 'items'} left`);
  }
}
