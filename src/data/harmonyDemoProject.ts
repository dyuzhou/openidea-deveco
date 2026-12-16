export const INITIAL_WORKSPACE_FILES: Record<string, string> = {
  "entry/src/main/ets/pages/Index.ets": `import { hilog } from '@kit.PerformanceAnalysisKit';

interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
}

@Entry
@Component
struct Index {
  @State message: string = '欢迎使用 OpenIDEA × DevEco Code';
  @State tasks: TaskItem[] = [
    { id: '1', title: '完成 ArkUI V2 状态管理迁移', completed: false },
    { id: '2', title: '运行 hvigorw assembleHap 编译验证', completed: true },
    { id: '3', title: '通过 HDC 推送至鸿蒙模拟器调试', completed: false }
  ];

  aboutToAppear(): void {
    hilog.info(0x0000, 'OpenIDEA', '%{public}s', 'Index 页面初始化完成');
  }

  build() {
    Column({ space: 16 }) {
      Text(this.message)
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
        .fontColor('#0F1115')

      List({ space: 10 }) {
        ForEach(this.tasks, (item: TaskItem) => {
          ListItem() {
            Row() {
              Checkbox({ name: item.id, group: 'todo' })
                .select(item.completed)
                .onChange((val: boolean) => {
                  item.completed = val;
                })
              Text(item.title)
                .fontSize(15)
                .margin({ left: 8 })
                .decoration({
                  type: item.completed ? TextDecorationType.LineThrough : TextDecorationType.None
                })
            }
            .width('100%')
            .padding(12)
            .backgroundColor('#F7F8F9')
            .borderRadius(8)
          }
        }, (item: TaskItem) => item.id)
      }
      .width('100%')
      .layoutWeight(1)
    }
    .width('100%')
    .height('100%')
    .padding(20)
    .backgroundColor('#FFFFFF')
  }
}
`,
  "entry/src/main/ets/entryability/EntryAbility.ets": `import { AbilityConstant, UIAbility, Want } from '@kit.AbilityKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { window } from '@kit.ArkUI';

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    hilog.info(0x0000, 'OpenIDEA', '%{public}s', 'Ability onCreate');
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    hilog.info(0x0000, 'OpenIDEA', '%{public}s', 'Ability onWindowStageCreate');
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        hilog.error(0x0000, 'OpenIDEA', 'Failed to load content: %{public}s', JSON.stringify(err));
        return;
      }
      hilog.info(0x0000, 'OpenIDEA', 'Succeeded in loading pages/Index');
    });
  }
}
`,
  "entry/src/main/module.json5": `{
  "module": {
    "name": "entry",
    "type": "entry",
    "description": "$string:module_desc",
    "mainElement": "EntryAbility",
    "deviceTypes": [
      "phone",
      "tablet",
      "2in1"
    ],
    "deliveryWithInstall": true,
    "installationFree": false,
    "pages": "$profile:main_pages",
    "abilities": [
      {
        "name": "EntryAbility",
        "srcEntry": "./ets/entryability/EntryAbility.ets",
        "description": "$string:EntryAbility_desc",
        "icon": "$media:layered_image",
        "label": "$string:EntryAbility_label",
        "startWindowIcon": "$media:startIcon",
        "startWindowBackground": "$color:start_window_background",
        "exported": true
      }
    ],
    "requestPermissions": [
      {
        "name": "ohos.permission.INTERNET"
      }
    ]
  }
}
`,
  "build-profile.json5": `{
  "app": {
    "signingConfigs": [],
    "products": [
      {
        "name": "default",
        "signingConfig": "default",
        "compatibleSdkVersion": "5.0.3(15)",
        "runtimeOS": "HarmonyOS"
      }
    ]
  },
  "modules": [
    {
      "name": "entry",
      "srcPath": "./entry",
      "targets": [
        {
          "name": "default",
          "applyToProduct": ["default"]
        }
      ]
    }
  ]
}
`,
  "hvigorfile.ts": `import { appTasks } from '@ohos/hvigor-ohos-plugin';

export default {
  system: appTasks,
  plugins: []
}
`,
  "oh-package.json5": `{
  "modelVersion": "5.0.0",
  "description": "OpenIDEA HarmonyOS 示例工程（集成 DevEco Code 中文智能体插件）",
  "dependencies": {},
  "devDependencies": {
    "@ohos/hypium": "1.0.19",
    "@ohos/hvigor-ohos-plugin": "5.0.3"
  }
}
`,
  ".openidea/plugins/deveco-code/plugin.toml": `id = "dyuzhou.deveco-code"
name = "DevEco Code 鸿蒙智能体"
version = "0.2.0"
description = "将 openharmony-sig/deveco-code 集成为 OpenIDEA 插件（简体中文汉化版），提供 ArkTS 编码、Hvigor 构建、HDC 调试与 MCP 技能引擎。"
homepage = "https://github.com/dyuzhou/openidea-deveco"
license = "Apache-2.0"
categories = ["ai", "tools"]
engines.openidea = "^1.20"
wasm = "dist/deveco_code_plugin.wasm"

[capabilities]
required = ["project.read", "agents", "storage", "events"]
optional = ["project.write", "process:hvigorw", "process:hdc", "process:deveco"]

[[contributes.views]]
id = "deveco-agent-view"
title = "DevEco Code 智能体"
location = "right"
web = "ui/index.html"

[[contributes.views]]
id = "deveco-toolchain-view"
title = "Hvigor & HDC 控制台"
location = "bottom"
web = "ui/console.html"
`
};
