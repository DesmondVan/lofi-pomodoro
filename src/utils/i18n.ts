import { BuiltinThemeId, ChimeSound, Language, Phase } from "../types";

export interface Translations {
  tabs: {
    timer: string;
    goals: string;
    stats: string;
    settings: string;
  };
  phases: Record<Phase, string>;
  pill: {
    dragTitle: string;
    noTask: string;
    shortBreakFallback: string;
    longBreakFallback: string;
    pause: string;
    start: string;
    expand: string;
  };
  header: {
    dragTitle: string;
    mute: string;
    unmute: string;
    collapse: string;
    close: string;
  };
  timer: {
    cycleTooltip: string;
    resetTitle: string;
    skipTitle: string;
    start: string;
    pause: string;
    activeGoal: string;
    changeTask: string;
    noTaskSelected: string;
    sessionsUnit: string;
    todayProgress: string;
    timePresets: string;
    presetTooltip: (focus: number, shortBreak: number) => string;
  };
  goals: {
    todayGoal: string;
    completedPrefix: string;
    sessionsLabel: string;
    decreaseGoal: string;
    increaseGoal: string;
    addNewTask: string;
    taskPlaceholder: string;
    estSessions: string;
    addTaskBtn: string;
    emptyLine1: string;
    emptyLine2: string;
    markUndone: string;
    markDone: string;
    clickToPin: string;
    pinnedTag: string;
    pinnedTooltip: string;
    pinTooltip: string;
    deleteTask: string;
  };
  stats: {
    today: string;
    sessionsDone: string;
    streak: string;
    daysUnit: string;
    keepItUp: string;
    startToday: string;
    todayTime: string;
    totalFocus: string;
    last7Days: string;
    totalSessions: string;
    chartTitle: string;
    chartUnit: string;
    dayTooltip: (date: string, sessions: number, mins: number) => string;
    minShort: string;
    hourShort: string;
  };
  settings: {
    language: string;
    languageDesc: string;
    theme: string;
    addTheme: string;
    themeStudioTitle: string;
    themeNamePlaceholder: string;
    colorBg: string;
    colorText: string;
    colorFocus: string;
    colorBreak: string;
    saveTheme: string;
    cancel: string;
    deleteTheme: string;
    copyJson: string;
    copiedJson: string;
    importJsonBtn: string;
    importPlaceholder: string;
    importApply: string;
    importError: string;
    acrylic: string;
    acrylicDesc: string;
    acrylicClear: string;
    acrylicSolid: string;
    widgetScale: string;
    widgetScaleDesc: string;
    customizeTime: (presetName: string) => string;
    focusMin: string;
    shortBreakMin: string;
    longBreakMin: string;
    longBreakInterval: string;
    newPresetPlaceholder: string;
    saveNew: string;
    deletePreset: string;
    autoStart: string;
    autoStartDesc: string;
    chimeSound: string;
    chimeSoundDesc: string;
    previewSound: string;
  };
  themes: Record<BuiltinThemeId, string>;
  chimes: Record<ChimeSound, { label: string; desc: string }>;
  notifications: {
    focusDoneTitle: string;
    focusDoneLong: (mins: number) => string;
    focusDoneShort: (mins: number) => string;
    breakDoneTitle: string;
    breakDoneBody: (mins: number) => string;
  };
  weekdays: string[];
}

export const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    tabs: {
      timer: "Đồng hồ",
      goals: "Mục tiêu",
      stats: "Thống kê",
      settings: "Cài đặt",
    },
    phases: {
      focus: "Tập trung",
      shortBreak: "Nghỉ ngắn",
      longBreak: "Nghỉ dài",
    },
    pill: {
      dragTitle: "Kéo để di chuyển vị trí widget",
      noTask: "Chưa ghim mục tiêu",
      shortBreakFallback: "Nghỉ ngắn thư giãn",
      longBreakFallback: "Nghỉ dài nạp năng lượng",
      pause: "Tạm dừng",
      start: "Bắt đầu",
      expand: "Mở rộng bảng điều khiển",
    },
    header: {
      dragTitle: "Kéo để di chuyển",
      mute: "Tắt tiếng chuông",
      unmute: "Bật tiếng chuông",
      collapse: "Thu gọn thành thanh nổi",
      close: "Đóng ứng dụng",
    },
    timer: {
      cycleTooltip: "Chu kỳ trước khi nghỉ dài",
      resetTitle: "Đặt lại đồng hồ",
      skipTitle: "Chuyển sang phiên tiếp theo",
      start: "Bắt đầu",
      pause: "Tạm dừng",
      activeGoal: "Mục tiêu đang làm",
      changeTask: "Đổi việc",
      noTaskSelected: "Chưa chọn đầu việc nào",
      sessionsUnit: "phiên",
      todayProgress: "Tiến độ hôm nay",
      timePresets: "Preset thời gian",
      presetTooltip: (f, s) => `${f}p tập trung / ${s}p nghỉ ngắn`,
    },
    goals: {
      todayGoal: "Mục tiêu hôm nay",
      completedPrefix: "Đã xong",
      sessionsLabel: "phiên",
      decreaseGoal: "Giảm mục tiêu ngày",
      increaseGoal: "Tăng mục tiêu ngày",
      addNewTask: "Thêm đầu việc mới",
      taskPlaceholder: "VD: Viết báo cáo, học tiếng Anh...",
      estSessions: "Số phiên:",
      addTaskBtn: "Thêm việc",
      emptyLine1: "Chưa có đầu việc nào.",
      emptyLine2: "Thêm mục tiêu đầu tiên và ghim lên thanh đồng hồ nhé!",
      markUndone: "Đánh dấu chưa xong",
      markDone: "Đánh dấu hoàn thành",
      clickToPin: "Bấm để ghim lên thanh thu gọn",
      pinnedTag: " · Đang ghim",
      pinnedTooltip: "Đang ghim lên widget",
      pinTooltip: "Ghim lên thanh thu gọn",
      deleteTask: "Xoá đầu việc",
    },
    stats: {
      today: "Hôm nay",
      sessionsDone: "Phiên hoàn thành",
      streak: "Chuỗi ngày",
      daysUnit: "ngày",
      keepItUp: "Giữ vững phong độ!",
      startToday: "Bắt đầu hôm nay nhé",
      todayTime: "Thời gian hôm nay",
      totalFocus: "Tổng tập trung",
      last7Days: "7 ngày qua",
      totalSessions: "Tổng số phiên",
      chartTitle: "Biểu đồ 7 ngày gần nhất",
      chartUnit: "Đơn vị: phiên",
      dayTooltip: (date, s, m) => `${date}: ${s} phiên (${m} phút)`,
      minShort: "p",
      hourShort: "g",
    },
    settings: {
      language: "Ngôn ngữ",
      languageDesc: "Chọn ngôn ngữ hiển thị cho ứng dụng",
      theme: "Chủ đề giao diện (Theme)",
      addTheme: "Tạo theme",
      themeStudioTitle: "Tạo / nhập theme cộng đồng",
      themeNamePlaceholder: "Tên theme (VD: Sakura, Nordic...)",
      colorBg: "Màu nền",
      colorText: "Màu chữ",
      colorFocus: "Nhấn Focus",
      colorBreak: "Nhấn Nghỉ",
      saveTheme: "Lưu theme",
      cancel: "Huỷ",
      deleteTheme: "Xoá theme này",
      copyJson: "Copy JSON",
      copiedJson: "Đã copy!",
      importJsonBtn: "Nhập JSON",
      importPlaceholder: 'Dán mã JSON theme vào đây...',
      importApply: "Nhập",
      importError: "JSON theme không hợp lệ (cần name, bg, text, focusAccent, breakAccent).",
      acrylic: "Độ mờ nền Acrylic",
      acrylicDesc: "Giảm xuống để nhìn xuyên mờ nền nhiều hơn",
      acrylicClear: "Trong mờ",
      acrylicSolid: "Đậm hơn",
      widgetScale: "Kích thước widget",
      widgetScaleDesc: "Phóng to / thu nhỏ toàn bộ thanh widget nổi",
      customizeTime: (name) => `Tuỳ chỉnh thời gian (${name})`,
      focusMin: "Tập trung (phút)",
      shortBreakMin: "Nghỉ ngắn (phút)",
      longBreakMin: "Nghỉ dài (phút)",
      longBreakInterval: "Số phiên trước nghỉ dài",
      newPresetPlaceholder: "Đặt tên để lưu thành preset mới...",
      saveNew: "Lưu mới",
      deletePreset: "Xoá preset này",
      autoStart: "Tự động chuyển phiên",
      autoStartDesc: "Tự đếm tiếp giờ nghỉ / giờ làm khi hết giờ",
      chimeSound: "Âm thanh chuông báo",
      chimeSoundDesc: "Phát chuông êm dịu khi hoàn thành phiên",
      previewSound: "Nghe thử",
    },
    themes: {
      espresso: "Cà phê tối",
      cream: "Giấy kem sáng",
      matcha: "Trà xanh Matcha",
      midnight: "Đêm mưa Lo-fi",
      sunset: "Hoàng hôn ấm",
    },
    chimes: {
      wooden: { label: "Chuông gỗ ấm", desc: "2 nốt marimba nhẹ nhàng" },
      bowl: { label: "Bát xoay (Singing Bowl)", desc: "Ngân vang êm dịu" },
      rhodes: { label: "Phím Rhodes Lo-fi", desc: "Hợp âm ấm áp thư giãn" },
    },
    notifications: {
      focusDoneTitle: "Hoàn thành phiên tập trung!",
      focusDoneLong: (m) => `Tuyệt vời! Đến giờ nghỉ dài ${m} phút.`,
      focusDoneShort: (m) => `Nghỉ ngắn ${m} phút để thư giãn mắt nhé.`,
      breakDoneTitle: "Hết giờ nghỉ rồi!",
      breakDoneBody: (m) => `Sẵn sàng cho phiên tập trung ${m} phút tiếp theo.`,
    },
    weekdays: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
  },
  en: {
    tabs: {
      timer: "Timer",
      goals: "Goals",
      stats: "Stats",
      settings: "Settings",
    },
    phases: {
      focus: "Focus",
      shortBreak: "Short Break",
      longBreak: "Long Break",
    },
    pill: {
      dragTitle: "Drag to move widget",
      noTask: "No goal pinned",
      shortBreakFallback: "Short break — relax",
      longBreakFallback: "Long break — recharge",
      pause: "Pause",
      start: "Start",
      expand: "Expand panel",
    },
    header: {
      dragTitle: "Drag to move",
      mute: "Mute chime",
      unmute: "Unmute chime",
      collapse: "Collapse to pill",
      close: "Close app",
    },
    timer: {
      cycleTooltip: "Sessions before long break",
      resetTitle: "Reset timer",
      skipTitle: "Skip to next phase",
      start: "Start",
      pause: "Pause",
      activeGoal: "Current goal",
      changeTask: "Switch",
      noTaskSelected: "No task selected",
      sessionsUnit: "sessions",
      todayProgress: "Today's progress",
      timePresets: "Time presets",
      presetTooltip: (f, s) => `${f}m focus / ${s}m short break`,
    },
    goals: {
      todayGoal: "Daily goal",
      completedPrefix: "Completed",
      sessionsLabel: "sessions",
      decreaseGoal: "Decrease daily goal",
      increaseGoal: "Increase daily goal",
      addNewTask: "Add new task",
      taskPlaceholder: "e.g. Write report, study English...",
      estSessions: "Sessions:",
      addTaskBtn: "Add task",
      emptyLine1: "No tasks yet.",
      emptyLine2: "Add your first goal and pin it to the timer bar!",
      markUndone: "Mark as incomplete",
      markDone: "Mark as complete",
      clickToPin: "Click to pin to collapsed bar",
      pinnedTag: " · Pinned",
      pinnedTooltip: "Pinned on widget",
      pinTooltip: "Pin to collapsed bar",
      deleteTask: "Delete task",
    },
    stats: {
      today: "Today",
      sessionsDone: "Sessions completed",
      streak: "Streak",
      daysUnit: "days",
      keepItUp: "Keep up the momentum!",
      startToday: "Start your streak today",
      todayTime: "Focus time today",
      totalFocus: "Total focused",
      last7Days: "Last 7 days",
      totalSessions: "Total sessions",
      chartTitle: "Last 7 days",
      chartUnit: "Unit: sessions",
      dayTooltip: (date, s, m) => `${date}: ${s} sessions (${m} min)`,
      minShort: "m",
      hourShort: "h",
    },
    settings: {
      language: "Language",
      languageDesc: "Choose display language",
      theme: "Color theme",
      addTheme: "New theme",
      themeStudioTitle: "Create / import community theme",
      themeNamePlaceholder: "Theme name (e.g. Sakura, Nordic...)",
      colorBg: "Background",
      colorText: "Text",
      colorFocus: "Focus",
      colorBreak: "Break",
      saveTheme: "Save theme",
      cancel: "Cancel",
      deleteTheme: "Delete theme",
      copyJson: "Copy JSON",
      copiedJson: "Copied!",
      importJsonBtn: "Import JSON",
      importPlaceholder: "Paste theme JSON here...",
      importApply: "Import",
      importError: "Invalid theme JSON (needs name, bg, text, focusAccent, breakAccent).",
      acrylic: "Acrylic opacity",
      acrylicDesc: "Lower for more frosted glass transparency",
      acrylicClear: "Translucent",
      acrylicSolid: "Solid",
      widgetScale: "Widget scale",
      widgetScaleDesc: "Resize the floating widget",
      customizeTime: (name) => `Customize timer (${name})`,
      focusMin: "Focus (min)",
      shortBreakMin: "Short break (min)",
      longBreakMin: "Long break (min)",
      longBreakInterval: "Sessions before long break",
      newPresetPlaceholder: "Name to save as new preset...",
      saveNew: "Save new",
      deletePreset: "Delete preset",
      autoStart: "Auto-start next phase",
      autoStartDesc: "Automatically start breaks and focus sessions",
      chimeSound: "Completion chime",
      chimeSoundDesc: "Play a gentle sound when a session ends",
      previewSound: "Preview",
    },
    themes: {
      espresso: "Dark Espresso",
      cream: "Warm Cream",
      matcha: "Matcha Moss",
      midnight: "Midnight Rain",
      sunset: "Warm Sunset",
    },
    chimes: {
      wooden: { label: "Warm Wooden Bell", desc: "Gentle two-note marimba" },
      bowl: { label: "Singing Bowl", desc: "Soft resonant harmonic" },
      rhodes: { label: "Lo-fi Rhodes", desc: "Warm relaxing chord" },
    },
    notifications: {
      focusDoneTitle: "Focus session complete!",
      focusDoneLong: (m) => `Great job! Time for a ${m}-minute long break.`,
      focusDoneShort: (m) => `Take a ${m}-minute short break to rest your eyes.`,
      breakDoneTitle: "Break is over!",
      breakDoneBody: (m) => `Ready for your next ${m}-minute focus session.`,
    },
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
};
