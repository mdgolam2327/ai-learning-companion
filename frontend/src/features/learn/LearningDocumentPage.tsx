import { TutorMascot } from "../tutor/TutorMascot";

interface LearningDocumentPageProps {
  onGoBack: () => void;
  onGoToPractice: () => void;
  onGoToTeacherChat: () => void;
}

const EXAMPLE_ARRAY = [4, 9, 15, 22, 30, 41, 55];

export function LearningDocumentPage({
  onGoBack,
  onGoToPractice,
  onGoToTeacherChat,
}: LearningDocumentPageProps) {
  return (
    <article className="animate-fade-slide-up mx-auto max-w-3xl space-y-8">
      <div>
        <button
          type="button"
          onClick={onGoBack}
          className="text-xs font-medium text-[#525252] underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#171717] transition-colors"
        >
          ← Back
        </button>
      </div>

      <header className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <TutorMascot mood="idle" size="md" />
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[#737373]">
              Step-by-Step Guide
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-[#171717]">
              Understanding Binary Search
            </h2>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#525252]">
          Binary Search is one of the fastest ways to find an item in a{" "}
          <strong className="font-medium text-[#171717]">sorted</strong> list.
          Instead of checking every element one by one, it cuts the search
          space in half on every step.
        </p>
      </header>

      {/* Section 1 */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 space-y-3">
        <h3 className="text-base font-semibold text-[#171717]">
          1. What is Searching &amp; Why Sorted Arrays Matter
        </h3>
        <p className="text-sm leading-relaxed text-[#525252]">
          Imagine looking up a friend&apos;s name in a paper phonebook or a word
          in a dictionary. You don&apos;t start at page 1 and read every single
          page! You open near the middle, check if your word comes before or
          after, and immediately ignore the half you don&apos;t need.
        </p>
        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="text-xs font-semibold text-[#171717]">
              Linear Search
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#525252]">
              Checks elements one by one from left to right. Works on any
              array, but can take up to{" "}
              <code className="font-mono text-[#171717]">n</code> steps.
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="text-xs font-semibold text-[#171717]">
              Binary Search
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#525252]">
              Requires a <strong className="text-[#171717]">sorted</strong>{" "}
              array. Halves the remaining elements each step, taking at most{" "}
              <code className="font-mono text-[#171717]">log2(n)</code> steps.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 space-y-4">
        <h3 className="text-base font-semibold text-[#171717]">
          2. Understanding <code className="font-mono">low</code>,{" "}
          <code className="font-mono">high</code>, and{" "}
          <code className="font-mono">mid</code>
        </h3>
        <p className="text-sm leading-relaxed text-[#525252]">
          Binary Search tracks the active search window using two 0-based
          indices: <code className="font-mono text-[#171717]">low</code> (the
          leftmost index) and{" "}
          <code className="font-mono text-[#171717]">high</code> (the rightmost
          index). At each step, we compute the middle index:
        </p>
        <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 font-mono text-xs text-[#171717]">
          mid = Math.floor((low + high) / 2)
        </div>
        <div className="grid grid-cols-7 gap-1.5 pt-1">
          {EXAMPLE_ARRAY.map((val, idx) => {
            const label =
              idx === 0 ? "low" : idx === 3 ? "mid" : idx === 6 ? "high" : "";
            return (
              <div key={idx} className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-full items-center justify-center rounded border font-mono text-sm font-medium ${
                    idx === 3
                      ? "border-[#18181B] bg-[#18181B] text-white"
                      : "border-[#E5E5E5] bg-[#F5F5F5] text-[#171717]"
                  }`}
                >
                  {val}
                </div>
                <span className="mt-1 font-mono text-[11px] text-[#737373]">
                  [{idx}] {label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3 */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 space-y-4">
        <h3 className="text-base font-semibold text-[#171717]">
          3. Step-by-Step Worked Example: Find{" "}
          <code className="font-mono">41</code> in{" "}
          <code className="font-mono">[4, 9, 15, 22, 30, 41, 55]</code>
        </h3>
        <div className="space-y-3 text-sm text-[#525252]">
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="font-mono text-xs font-semibold text-[#171717]">
              Iteration 1: low = 0, high = 6
            </div>
            <p className="mt-1 text-xs leading-relaxed">
              <code className="font-mono text-[#171717]">
                mid = floor((0 + 6) / 2) = 3
              </code>
              .{" "}
              <code className="font-mono text-[#171717]">array[3] = 22</code>.
              Since <code className="font-mono">22 &lt; 41</code>, target 41
              must be to the right. Discard the left half by setting{" "}
              <code className="font-mono text-[#171717]">
                low = mid + 1 = 4
              </code>
              .
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="font-mono text-xs font-semibold text-[#171717]">
              Iteration 2: low = 4, high = 6
            </div>
            <p className="mt-1 text-xs leading-relaxed">
              <code className="font-mono text-[#171717]">
                mid = floor((4 + 6) / 2) = 5
              </code>
              .{" "}
              <code className="font-mono text-[#171717]">array[5] = 41</code>.
              Since <code className="font-mono">41 === 41</code>, we found the
              target at index <strong className="text-[#171717]">5</strong> in
              just 2 checks!
            </p>
          </div>
        </div>
      </section>

      {/* Section 4 */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 space-y-2">
        <h3 className="text-base font-semibold text-[#171717]">
          4. What Happens When Target Is Not Found?
        </h3>
        <p className="text-sm leading-relaxed text-[#525252]">
          The loop runs only while{" "}
          <code className="font-mono text-[#171717]">low &lt;= high</code>. If
          the target is absent, <code className="font-mono">low</code>{" "}
          eventually becomes greater than{" "}
          <code className="font-mono">high</code> (<code className="font-mono">low &gt; high</code>
          ), meaning the search window is empty, and the function returns{" "}
          <code className="font-mono text-[#171717]">-1</code>.
        </p>
      </section>

      {/* Section 5 */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8 space-y-4">
        <h3 className="text-base font-semibold text-[#171717]">
          5. Clean Code &amp; Complexity
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 font-mono text-xs font-medium text-[#737373]">
              JavaScript
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 font-mono text-xs leading-relaxed text-[#171717]">
{`function binarySearch(arr, target) {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`}
            </pre>
          </div>
          <div>
            <div className="mb-1.5 font-mono text-xs font-medium text-[#737373]">
              Python
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 font-mono text-xs leading-relaxed text-[#171717]">
{`def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`}
            </pre>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 pt-1 font-mono text-xs text-[#525252]">
          <span>
            Time Complexity: <strong className="text-[#171717]">O(log n)</strong>
          </span>
          <span>
            Space Complexity: <strong className="text-[#171717]">O(1)</strong>
          </span>
        </div>
      </section>

      {/* Bottom Comprehension Confirmation */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <h3 className="text-base font-semibold text-[#171717]">
          Do you now understand Binary Search clearly?
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onGoToPractice}
            className="rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            Yes, I understand. Take me to practice.
          </button>
          <button
            type="button"
            onClick={onGoToTeacherChat}
            className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors"
          >
            No, I still don&apos;t understand. Explain it to me.
          </button>
        </div>
      </section>
    </article>
  );
}
