/**
 * Test page to demonstrate the AI Loading Indicator functionality.
 * This page allows manual testing of the loading indicator without requiring the backend.
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAILoadingStore, AI_OPERATION_MESSAGES, type AIOperationType } from "@/store/aiLoadingStore";

const operationTypes: AIOperationType[] = [
  "parse-task",
  "create-task",
  "generate-plan",
  "generate-summary",
  "analyze-journal",
  "project-chat",
  "generate-research",
  "generate-roadmap",
];

export function TestAILoadingPage() {
  const { startOperation, endOperation, operations, clearAll } = useAILoadingStore();
  const [activeIds, setActiveIds] = useState<string[]>([]);

  const simulateOperation = (type: AIOperationType, duration: number = 3000) => {
    const id = startOperation({
      type,
      message: AI_OPERATION_MESSAGES[type],
    });
    setActiveIds((prev) => [...prev, id]);

    // Auto-end after duration
    setTimeout(() => {
      endOperation(id);
      setActiveIds((prev) => prev.filter((i) => i !== id));
    }, duration);
  };

  const startPersistentOperation = (type: AIOperationType) => {
    const id = startOperation({
      type,
      message: AI_OPERATION_MESSAGES[type],
    });
    setActiveIds((prev) => [...prev, id]);
  };

  return (
    <div className="container mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">AI Loading Indicator Test</h1>
        <p className="text-muted-foreground mt-2">
          Test the global AI loading indicator by triggering simulated operations.
          The indicator should appear in the bottom-left corner.
        </p>
      </div>

      {/* Quick Test Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Test (Auto-ends after 3s)</CardTitle>
          <CardDescription>
            Click any button to simulate an AI operation that automatically ends after 3 seconds.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {operationTypes.map((type) => (
              <Button
                key={type}
                variant="outline"
                onClick={() => simulateOperation(type)}
              >
                {AI_OPERATION_MESSAGES[type]}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Persistent Operations */}
      <Card>
        <CardHeader>
          <CardTitle>Persistent Operations</CardTitle>
          <CardDescription>
            Start operations that stay active until manually cleared.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {operationTypes.slice(0, 4).map((type) => (
              <Button
                key={type}
                onClick={() => startPersistentOperation(type)}
              >
                Start: {type}
              </Button>
            ))}
          </div>
          <Button variant="destructive" onClick={clearAll}>
            Clear All Operations
          </Button>
        </CardContent>
      </Card>

      {/* Current State */}
      <Card>
        <CardHeader>
          <CardTitle>Current State</CardTitle>
          <CardDescription>
            Active operations in the store
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p>
              <strong>Active Operations:</strong> {operations.size}
            </p>
            {operations.size > 0 && (
              <ul className="list-disc list-inside space-y-1">
                {Array.from(operations.values()).map((op) => (
                  <li key={op.id} className="text-sm">
                    <span className="font-medium">{op.type}</span>: {op.message}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-2 h-6"
                      onClick={() => {
                        endOperation(op.id);
                        setActiveIds((prev) => prev.filter((i) => i !== op.id));
                      }}
                    >
                      End
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-2">What to test:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
            <li>Click a "Quick Test" button - indicator should appear in bottom-left</li>
            <li>Watch the shimmer animation at the bottom of the indicator</li>
            <li>Indicator should fade out after 3 seconds</li>
            <li>Start multiple persistent operations - should show "+N more" count</li>
            <li>Clear all to reset</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

export default TestAILoadingPage;
