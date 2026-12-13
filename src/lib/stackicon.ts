import type { ComponentType, SVGProps } from "react"
import {
  Android,
  Compose as ComposeIcon,
  Dotnet as DotnetIcon,
  GitIcon,
  Graphql as GraphqlIcon,
  Mongodb as MongodbIcon,
  Nginx as NginxIcon,
  Pytorch as PytorchIcon,
  Supabase as SupabaseIcon,
} from "@dev.icons/react"

import {
  CSharpIcon,
  DockerIcon,
  DrizzleIcon,
  FastapiIcon,
  FirebaseIcon,
  FlutterIcon,
  HonoIcon,
  JavascriptIcon,
  JenkinsIcon,
  KotlinIcon,
  McpIcon,
  MysqlIcon,
  NestjsIcon,
  NextjsIcon,
  NodejsIcon,
  PostgresqlIcon,
  PythonIcon,
  ReactIcon,
  RedisIcon,
  RustIcon,
  TailwindIcon,
  TauriIcon,
  TypescriptIcon,
} from "@/components/icons/custom-icons"

type StackIconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string }
>

/**
 * Stacks use React icon components that render SVG.
 * Kotlin Multiplatform shares the Kotlin mark.
 */
export const MY_STACKS: Record<string, StackIconComponent> = {
  "ASP.NET Core": DotnetIcon,
  Android: Android,
  "Jetpack Compose": ComposeIcon,
  Kotlin: KotlinIcon,
  "Kotlin Multiplatform": KotlinIcon,
  "C#": CSharpIcon,
  Rust: RustIcon,
  React: ReactIcon,
  Flutter: FlutterIcon,
  "Next.js": NextjsIcon,
  Tailwind: TailwindIcon,
  TypeScript: TypescriptIcon,
  JavaScript: JavascriptIcon,
  Hono: HonoIcon,
  Drizzle: DrizzleIcon,
  NGINX: NginxIcon,
  GraphQL: GraphqlIcon,
  MySQL: MysqlIcon,
  PostgreSQL: PostgresqlIcon,
  Python: PythonIcon,
  "PyTorch/TIMM": PytorchIcon,
  FastAPI: FastapiIcon,
  "Node.js": NodejsIcon,
  NestJS: NestjsIcon,
  MCP: McpIcon,
  Tauri: TauriIcon,
  Git: GitIcon,
  Jenkins: JenkinsIcon,
  MongoDB: MongodbIcon,
  Firebase: FirebaseIcon,
  Supabase: SupabaseIcon,
  Redis: RedisIcon,
  Docker: DockerIcon,
}

/**
 * Stacks shown in the "Tools & Technologies" section on the home page.
 * Edit this list to choose which stacks appear there (order is preserved).
 * Every entry must be a key of MY_STACKS.
 */
export const HOME_STACK_GROUPS = [
  {
    label: "Languages",
    items: ["C#", "TypeScript", "JavaScript", "Python", "Kotlin"],
  },
  { label: "Backend", items: ["ASP.NET Core", "Node.js", "NestJS"] },
  { label: "Frontend", items: ["React", "Next.js", "Tailwind"] },
  { label: "Mobile", items: ["Android"] },
  { label: "Desktop", items: ["Tauri"] },
  { label: "AI", items: ["MCP"] },
  { label: "Databases", items: ["MySQL", "PostgreSQL", "Redis", "Firebase"] },
  { label: "DevOps", items: ["Docker", "NGINX", "Jenkins", "Git"] },
]

export const HOME_STACKS: (keyof typeof MY_STACKS)[] =
  HOME_STACK_GROUPS.flatMap((group) => group.items)
