"use client"

import * as React from "react"
import { Code2, Eye } from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/**
 * shadcn-docs style Preview / Code switcher. Both panels arrive as slots from
 * the server page, so this island only owns which tab is showing.
 */
export function ComponentPreview({
  preview,
  code,
}: {
  preview: React.ReactNode
  code: React.ReactNode
}) {
  return (
    <Tabs defaultValue="preview" className="gap-4">
      <TabsList variant="line" className="h-8 p-0">
        <TabsTrigger value="preview" className="px-0 pr-3">
          <Eye data-icon="inline-start" />
          Preview
        </TabsTrigger>
        <TabsTrigger value="code" className="px-0 pr-3">
          <Code2 data-icon="inline-start" />
          Code
        </TabsTrigger>
      </TabsList>
      {/* keepMounted: switching to Code and back shouldn't remount the strip
          and redraw its canvas. */}
      <TabsContent value="preview" keepMounted>
        {preview}
      </TabsContent>
      <TabsContent value="code">{code}</TabsContent>
    </Tabs>
  )
}
