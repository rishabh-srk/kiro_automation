import { test, expect } from '../fixtures/todo.fixture';

const BUY_MILK = 'Buy milk';
const WALK_DOG = 'Walk the dog';
const WRITE_TESTS = 'Write tests';

test.describe('TodoMVC', () => {
  test.describe('add a todo', () => {
    test('adds a todo and clears the input', async ({ todoPage }) => {
      await todoPage.addTodo(BUY_MILK);

      await todoPage.expectTodoTitles([BUY_MILK]);
      await expect(todoPage.newTodoInput).toBeEmpty();
    });

    test('adds multiple todos in order', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.expectTodoTitles([BUY_MILK, WALK_DOG]);
    });
  });

  test.describe('delete a todo', () => {
    test('removes only the deleted todo', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.deleteTodo(BUY_MILK);

      await todoPage.expectTodoTitles([WALK_DOG]);
    });

    test('hides the list when the last todo is deleted', async ({ todoPage }) => {
      await todoPage.addTodo(BUY_MILK);

      await todoPage.deleteTodo(BUY_MILK);

      await expect(todoPage.todoItems).toHaveCount(0);
      await expect(todoPage.todoCount).toBeHidden();
    });
  });

  test.describe('mark a todo as completed', () => {
    test('marks a single todo as completed', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.completeTodo(BUY_MILK);

      await todoPage.expectTodoCompleted(BUY_MILK);
      await expect(todoPage.itemByTitle(WALK_DOG)).not.toHaveClass(/completed/);
    });

    test('shows the Clear completed button once a todo is completed', async ({ todoPage }) => {
      await todoPage.addTodo(BUY_MILK);
      await expect(todoPage.clearCompletedButton).toBeHidden();

      await todoPage.completeTodo(BUY_MILK);

      await expect(todoPage.clearCompletedButton).toBeVisible();
    });
  });

  test.describe('todo count', () => {
    test('uses singular wording for one item', async ({ todoPage }) => {
      await todoPage.addTodo(BUY_MILK);

      await todoPage.expectRemainingCount(1);
    });

    test('increments the count as todos are added', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG, WRITE_TESTS]);

      await todoPage.expectRemainingCount(3);
    });

    test('decrements the count when a todo is completed', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG, WRITE_TESTS]);

      await todoPage.completeTodo(BUY_MILK);

      await todoPage.expectRemainingCount(2);
    });

    test('decrements the count when an active todo is deleted', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.deleteTodo(BUY_MILK);

      await todoPage.expectRemainingCount(1);
    });

    test('shows 0 items left when all todos are completed', async ({ todoPage }) => {
      await todoPage.addTodos([BUY_MILK, WALK_DOG]);

      await todoPage.toggleAll.check();

      await todoPage.expectRemainingCount(0);
    });
  });
});
