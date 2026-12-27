import { test, expect } from '../fixtures/todo.fixture';

const BUY_MILK = 'Buy milk';
const WALK_DOG = 'Walk the dog';
const WRITE_TESTS = 'Write tests';

test.describe('TodoMVC: edit, filter and clear', () => {
  test.describe('edit a todo', () => {
    test('saves the new title on Enter', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.editTodo(BUY_MILK, 'Buy oat milk');

      await todoPage.expectTodoTitles(['Buy oat milk', WALK_DOG]);
    });

    test('trims whitespace from the edited title', async ({ todoPage }) => {
      await todoPage.addTodo(BUY_MILK);

      await todoPage.editTodo(BUY_MILK, '   Buy bread   ');

      // toHaveText normalizes whitespace, so compare the raw text content.
      await expect
        .poll(() => todoPage.todoItems.getByTestId('todo-title').allTextContents())
        .toEqual(['Buy bread']);
    });

    test('cancels the edit on Escape', async ({ todoPage }) => {
      await todoPage.addTodo(BUY_MILK);

      const input = await todoPage.startEditing(BUY_MILK);
      await input.fill('Something else');
      await input.press('Escape');

      await expect(input).toBeHidden();
      await todoPage.expectTodoTitles([BUY_MILK]);
      await expect(todoPage.page.getByText('Something else')).toHaveCount(0);
    });

    test('edits only the exact title when titles overlap', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, `${BUY_MILK} 2`]);

      await todoPage.editTodo(BUY_MILK, 'Buy cheese');

      await todoPage.expectTodoTitles(['Buy cheese', `${BUY_MILK} 2`]);
    });

    test('removes the todo when the title is cleared', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.editTodo(BUY_MILK, '');

      await todoPage.expectTodoTitles([WALK_DOG]);
    });
  });

  test.describe('filters', () => {
    test.beforeEach(async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG, WRITE_TESTS]);
      await todoPage.completeTodo(WALK_DOG);
    });

    test('Active shows only incomplete todos', async ({ todoPage, page }) => {
      await todoPage.filterBy('Active');

      await expect(page).toHaveURL(/#\/active$/);
      await todoPage.expectTodoTitles([BUY_MILK, WRITE_TESTS]);
    });

    test('Completed shows only completed todos', async ({ todoPage, page }) => {
      await todoPage.filterBy('Completed');

      await expect(page).toHaveURL(/#\/completed$/);
      await todoPage.expectTodoTitles([WALK_DOG]);
    });

    test('All shows every todo again', async ({ todoPage, page }) => {
      await todoPage.filterBy('Completed');
      await expect(page).toHaveURL(/#\/completed$/);
      await todoPage.expectTodoTitles([WALK_DOG]);

      await todoPage.filterBy('All');

      await expect(page).toHaveURL(/#\/$/);

      await todoPage.expectTodoTitles([BUY_MILK, WALK_DOG, WRITE_TESTS]);
    });

    test('highlights the selected filter', async ({ todoPage, page }) => {
      await todoPage.filterBy('Active');

      await expect(page.getByRole('link', { name: 'Active', exact: true })).toHaveClass(/selected/);
      await expect(page.getByRole('link', { name: 'All', exact: true })).not.toHaveClass(/selected/);
    });
  });

  test.describe('clear completed', () => {
    test('removes completed todos and keeps active ones', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG, WRITE_TESTS]);
      await todoPage.completeTodo(BUY_MILK);
      await todoPage.completeTodo(WRITE_TESTS);
      await expect(todoPage.clearCompletedButton).toBeVisible();

      await todoPage.clearCompleted();

      await todoPage.expectTodoTitles([WALK_DOG]);
      await todoPage.expectRemainingCount(1);
      await expect(todoPage.clearCompletedButton).toBeHidden();
    });
  });

  test.describe('persistence', () => {
    test('keeps todos and their state after a reload', async ({ todoPage, page }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);
      await todoPage.completeTodo(BUY_MILK);
      await todoPage.expectTodoCompleted(BUY_MILK);
      await todoPage.expectRemainingCount(1);

      await page.reload();

      await todoPage.expectTodoTitles([BUY_MILK, WALK_DOG]);
      await todoPage.expectTodoCompleted(BUY_MILK);
      await todoPage.expectRemainingCount(1);
    });
  });
});
