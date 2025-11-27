// =============================================================================
// 【参考】JSX例 (実際のReactコード)
// =============================================================================
// function MyComponent() {
//   return <h1 title="foo">Hello</h1>;
// }
// ReactDOM.render(<MyComponent />, container);

// =============================================================================
// 【カテゴリ1】仮想DOM作成関数 (createElement)
// =============================================================================

/**
 * 仮想DOM要素を作成する (React.createElementの模倣)
 * @param {string} type - 要素のタイプ (例: "h1", "div")
 * @param {object} props - プロパティオブジェクト
 * @param {...*} children - 子要素 (可変長引数)
 */
function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...props,
      children: children.map((child) =>
        typeof child === "object" ? child : createTextElement(child)
      ),
    },
  };
}

/**
 * テキスト要素用の仮想DOMを作成
 * @param {string} text - テキスト内容
 */
function createTextElement(text) {
  return {
    type: "TEXT_ELEMENT",
    props: {
      nodeValue: text,
      children: [],
    },
  };
}

function createDom(fiber) {
  // 2-1. DOM要素の作成 (テキストノードか通常要素か判定)
  const dom =
    fiber.type === "TEXT_ELEMENT"
      ? document.createTextNode(fiber.props.nodeValue)
      : document.createElement(fiber.type);

  // 2-2. プロパティの設定 (childrenを除く)
  Object.keys(fiber.props)
    .filter((key) => key !== "children")
    .forEach((name) => {
      dom[name] = fiber.props[name];
    });

  return dom;
}

function commitRoot() {
  commitWork(wipRoot.child);
  wipRoot = null;
}

function commitWork(fiber) {
  if (!fiber) {
    return;
  }

  const domParent = fiber.parent.dom;
  domParent.appendChild(fiber.dom);
  commitWork(fiber.child);
  commitWork(fiber.sibling);
}

function render(element, container) {
  wipRoot = {
    dom: container,
    props: {
      children: [element],
    },
  };
  nextUnitOfWork = wipRoot;
}

let nextUnitOfWork = null;
let wipRoot = null;

function workLoop(deadline) {
  let shouldYield = false; // 空いている

  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = perfomUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }
  requestIdleCallback(workLoop);

  if (!nextUnitOfWork && wipRoot) {
    commitRoot();
  }
}

function perfomUnitOfWork(fiber) {
  if (!fiber.dom) {
    fiber.dom = createDom(fiber);
  }

  const elements = fiber.props.children;
  let index = 0;
  let prevSibling = null;

  while (index < elements.length) {
    const element = elements[index];

    const newFiber = {
      type: element.type,
      props: element.props,
      parent: fiber,
      dom: null,
    };

    if (index === 0) {
      fiber.child = newFiber;
    } else {
      prevSibling.sibling = newFiber;
    }

    prevSibling = newFiber;

    index++;
  }

  if (fiber.child) {
    return fiber.child;
  }
  let nextFiber = fiber;
  while (nextFiber) {
    if (nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent;
  }
}

requestIdleCallback(workLoop);

// =============================================================================
// 【カテゴリ3】MyReactライブラリオブジェクト
// =============================================================================

const MyReact = {
  createElement,
  render,
};

export default MyReact;

// =============================================================================
// 【カテゴリ4】アプリケーション実行コード
// =============================================================================

// 4-1. DOMコンテナの取得
// const container = document.getElementById("root");

// 4-2. 仮想DOMの作成
// const element = MyReact.createElement("h1", { title: "foo" }, "Hello");

// 4-3. レンダリング実行
// MyReact.render(element, container);
