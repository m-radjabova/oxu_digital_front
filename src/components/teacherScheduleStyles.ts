import type { Interpolation, Theme } from '@emotion/react'

// Material UI global styles preserve the existing responsive layout.
export const teacherScheduleStyles = [
  {
    ".teacher-schedule": {
      "maxWidth": "1800px",
      "margin": "auto",
      "padding": "0 12px 32px",
      "color": "var(--color-slate-900)"
    }
  },
  {
    ".ts-heading": {
      "display": "flex",
      "justifyContent": "space-between",
      "alignItems": "center",
      "gap": "16px",
      "marginBottom": "24px"
    }
  },
  {
    ".ts-heading p": {
      "color": "var(--color-action-primary)",
      "fontSize": "12px",
      "fontWeight": "800",
      "letterSpacing": ".12em",
      "margin": "0 0 6px"
    }
  },
  {
    ".ts-heading h1": {
      "color": "var(--color-slate-900)",
      "fontSize": "clamp(26px,3vw,34px)",
      "fontWeight": "800",
      "letterSpacing": "-.035em",
      "margin": "0"
    }
  },
  {
    ".ts-heading span": {
      "display": "block",
      "marginTop": "4px",
      "color": "var(--color-slate-500)",
      "fontSize": "14px"
    }
  },
  {
    ".ts-today": {
      "border": "1px solid var(--color-slate-100)",
      "borderRadius": "14px",
      "background": "var(--color-surface)",
      "padding": "11px 20px",
      "fontSize": "14px",
      "fontWeight": "700",
      "color": "var(--color-slate-900)",
      "minHeight": "44px"
    }
  },
  {
    ".ts-today:hover,.ts-period-nav button:hover,.ts-calendar-header button:hover": {
      "background": "var(--color-accent-soft)",
      "color": "var(--color-action-primary)"
    }
  },
  {
    ".ts-layout": {
      "display": "grid",
      "gridTemplateColumns": "minmax(0,1fr) 280px",
      "alignItems": "start",
      "gap": "20px"
    }
  },
  {
    ".ts-main": {
      "minWidth": "0",
      "display": "grid",
      "gap": "20px"
    }
  },
  {
    ".ts-stats": {
      "display": "grid",
      "gridTemplateColumns": "repeat(4,minmax(0,1fr))",
      "gap": "14px"
    }
  },
  {
    ".ts-stat,.ts-board,.ts-side-card": {
      "background": "var(--color-surface)",
      "border": "1px solid var(--color-slate-100)",
      "boxShadow": "none",
      "borderRadius": "var(--radius-panel)"
    }
  },
  {
    ".ts-stat": {
      "display": "flex",
      "alignItems": "center",
      "gap": "14px",
      "minWidth": "0",
      "padding": "20px 17px"
    }
  },
  {
    ".ts-stat > div": {
      "minWidth": "0"
    }
  },
  {
    ".ts-stat > div > span": {
      "color": "var(--color-slate-500)",
      "fontSize": "14px",
      "fontWeight": "600"
    }
  },
  {
    ".ts-stat strong": {
      "display": "block",
      "color": "var(--color-slate-900)",
      "fontSize": "26px",
      "lineHeight": "1.2",
      "marginTop": "6px"
    }
  },
  {
    ".ts-stat strong small": {
      "fontSize": "15px"
    }
  },
  {
    ".ts-icon": {
      "width": "48px",
      "height": "48px",
      "flex": "none",
      "display": "grid",
      "placeItems": "center",
      "borderRadius": "14px"
    }
  },
  {
    ".ts-icon svg": {
      "fontSize": "25px"
    }
  },
  {
    ".ts-icon.all": {
      "color": "var(--color-action-primary)",
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-icon.lecture": {
      "color": "var(--color-action-primary)",
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-icon.practice": {
      "color": "var(--color-action-primary)",
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-icon.lab": {
      "color": "var(--color-emerald-600)",
      "background": "var(--color-emerald-50)"
    }
  },
  {
    ".ts-board": {
      "padding": "20px",
      "overflow": "hidden"
    }
  },
  {
    ".ts-toolbar": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "flexWrap": "wrap",
      "gap": "14px",
      "marginBottom": "20px"
    }
  },
  {
    ".ts-tabs": {
      "display": "flex",
      "padding": "4px",
      "gap": "3px",
      "borderRadius": "14px",
      "background": "var(--color-accent-soft)",
      "overflowX": "auto"
    }
  },
  {
    ".ts-tabs button": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "center",
      "gap": "7px",
      "minHeight": "42px",
      "padding": "9px 15px",
      "whiteSpace": "nowrap",
      "color": "var(--color-slate-500)",
      "fontWeight": "700",
      "fontSize": "13px",
      "borderRadius": "11px",
      "transition": "background .2s,color .2s,box-shadow .2s"
    }
  },
  {
    ".ts-tabs button svg": {
      "fontSize": "18px"
    }
  },
  {
    ".ts-tabs button:hover": {
      "color": "var(--color-action-primary)"
    }
  },
  {
    ".ts-tabs button.active": {
      "background": "var(--color-control-active)",
      "color": "white",
      "boxShadow": "none"
    }
  },
  {
    ".ts-period-nav": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "gap": "9px",
      "border": "1px solid var(--color-slate-100)",
      "borderRadius": "13px",
      "padding": "3px"
    }
  },
  {
    ".ts-period-nav strong": {
      "whiteSpace": "nowrap",
      "fontSize": "13px",
      "textAlign": "center"
    }
  },
  {
    ".ts-period-nav button,.ts-calendar-header button": {
      "display": "grid",
      "placeItems": "center",
      "borderRadius": "10px",
      "width": "35px",
      "height": "35px",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-table-scroll": {
      "overflowX": "auto",
      "border": "1px solid var(--color-slate-100)",
      "borderRadius": "15px"
    }
  },
  {
    ".ts-week": {
      "width": "100%",
      "minWidth": "820px",
      "borderCollapse": "separate",
      "borderSpacing": "0",
      "tableLayout": "fixed"
    }
  },
  {
    ".ts-week th,.ts-week td": {
      "borderRight": "1px solid var(--color-slate-100)",
      "borderBottom": "1px solid var(--color-slate-100)"
    }
  },
  {
    ".ts-week tr > :last-child": {
      "borderRight": "0"
    }
  },
  {
    ".ts-week tbody tr:last-child > *": {
      "borderBottom": "0"
    }
  },
  {
    ".ts-week thead th": {
      "background": "var(--color-accent-soft)",
      "padding": "15px 6px",
      "fontSize": "13px",
      "color": "var(--color-slate-900)"
    }
  },
  {
    ".ts-week thead th:first-child": {
      "width": "125px"
    }
  },
  {
    ".ts-week thead th small": {
      "display": "block",
      "color": "var(--color-slate-500)",
      "fontWeight": "500",
      "marginTop": "4px"
    }
  },
  {
    ".ts-week thead th.is-today": {
      "color": "var(--color-action-primary)",
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-week tbody th": {
      "padding": "6px",
      "background": "var(--color-surface)"
    }
  },
  {
    ".ts-week tbody th div": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "center",
      "flexDirection": "column",
      "minHeight": "84px",
      "borderRadius": "11px",
      "background": "var(--color-accent-soft)",
      "fontSize": "12px",
      "whiteSpace": "nowrap",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-week tbody th small": {
      "marginTop": "4px",
      "fontSize": "12px",
      "fontWeight": "500",
      "color": "var(--color-slate-400)"
    }
  },
  {
    ".ts-week td": {
      "verticalAlign": "top",
      "height": "98px",
      "padding": "5px"
    }
  },
  {
    ".ts-lesson": {
      "width": "100%",
      "height": "100%",
      "minHeight": "84px",
      "display": "flex",
      "gap": "8px",
      "textAlign": "left",
      "padding": "10px 8px",
      "borderRadius": "11px",
      "transition": "transform .18s, box-shadow .18s"
    }
  },
  {
    ".ts-lesson:hover": {
      "transform": "translateY(-2px)",
      "boxShadow": "0 7px 16px var(--color-action-primary)"
    }
  },
  {
    ".ts-lesson.lecture,.ts-month-lesson.lecture": {
      "background": "var(--color-accent-soft)",
      "color": "var(--color-action-primary)"
    }
  },
  {
    ".ts-lesson.practice,.ts-month-lesson.practice": {
      "background": "var(--color-accent-soft)",
      "color": "var(--color-action-primary)"
    }
  },
  {
    ".ts-lesson.lab,.ts-month-lesson.lab": {
      "background": "var(--color-emerald-50)",
      "color": "var(--color-emerald-600)"
    }
  },
  {
    ".ts-lesson-icon": {
      "flex": "none",
      "display": "grid",
      "placeItems": "center",
      "width": "28px",
      "height": "28px",
      "borderRadius": "8px",
      "background": "var(--color-surface)"
    }
  },
  {
    ".ts-lesson-icon svg": {
      "fontSize": "17px"
    }
  },
  {
    ".ts-lesson strong": {
      "display": "block",
      "fontSize": "12px",
      "lineHeight": "1.35",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".ts-lesson small": {
      "display": "block",
      "color": "var(--color-slate-500)",
      "fontSize": "11px",
      "lineHeight": "1.35",
      "marginTop": "7px",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".ts-legend": {
      "display": "flex",
      "flexWrap": "wrap",
      "gap": "20px",
      "padding": "20px 4px 0",
      "color": "var(--color-slate-500)",
      "fontSize": "12px",
      "fontWeight": "600"
    }
  },
  {
    ".ts-legend span": {
      "display": "flex",
      "alignItems": "center",
      "gap": "7px"
    }
  },
  {
    ".ts-legend i": {
      "width": "10px",
      "height": "10px",
      "borderRadius": "50%"
    }
  },
  {
    ".ts-legend .lecture": {
      "background": "var(--color-action-primary)"
    }
  },
  {
    ".ts-legend .practice": {
      "background": "var(--color-brand-300)"
    }
  },
  {
    ".ts-legend .lab": {
      "background": "var(--color-emerald-600)"
    }
  },
  {
    ".ts-sidebar": {
      "display": "grid",
      "gap": "20px"
    }
  },
  {
    ".ts-side-card": {
      "padding": "22px"
    }
  },
  {
    ".ts-calendar-header": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between"
    }
  },
  {
    ".ts-calendar-header h2": {
      "fontSize": "17px",
      "color": "var(--color-slate-900)",
      "fontWeight": "800"
    }
  },
  {
    ".ts-calendar-weekdays,.ts-calendar-grid": {
      "display": "grid",
      "gridTemplateColumns": "repeat(7,minmax(0,1fr))",
      "textAlign": "center"
    }
  },
  {
    ".ts-calendar-weekdays": {
      "margin": "20px 0 8px",
      "color": "var(--color-slate-500)",
      "fontSize": "12px"
    }
  },
  {
    ".ts-calendar-grid button": {
      "aspectRatio": "1",
      "borderRadius": "11px",
      "fontSize": "13px",
      "fontWeight": "650",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-calendar-grid button:hover": {
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-calendar-grid button.outside": {
      "color": "var(--color-slate-400)"
    }
  },
  {
    ".ts-calendar-grid button.in-week": {
      "background": "var(--color-accent-soft)",
      "color": "var(--color-action-primary)"
    }
  },
  {
    ".ts-calendar-grid button.today": {
      "boxShadow": "inset 0 0 0 1px var(--color-brand-300)"
    }
  },
  {
    ".ts-calendar-grid button.selected": {
      "color": "white",
      "background": "var(--color-control-active)",
      "boxShadow": "0 5px 12px var(--color-action-primary)"
    }
  },
  {
    ".ts-side-title": {
      "display": "flex",
      "alignItems": "center",
      "flexWrap": "wrap",
      "gap": "7px",
      "fontSize": "16px",
      "fontWeight": "800",
      "color": "var(--color-slate-900)"
    }
  },
  {
    ".ts-side-title svg": {
      "color": "var(--color-action-primary)",
      "fontSize": "22px"
    }
  },
  {
    ".ts-side-title span": {
      "color": "var(--color-slate-500)",
      "fontSize": "12px",
      "fontWeight": "600"
    }
  },
  {
    ".ts-today-list": {
      "display": "grid",
      "gap": "6px",
      "marginTop": "17px"
    }
  },
  {
    ".ts-lesson-row": {
      "display": "flex",
      "width": "100%",
      "alignItems": "center",
      "gap": "12px",
      "padding": "12px 8px",
      "borderRadius": "13px",
      "textAlign": "left",
      "transition": "background .2s"
    }
  },
  {
    ".ts-lesson-row:hover": {
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-lesson-row > svg": {
      "marginLeft": "auto",
      "flex": "none",
      "color": "var(--color-slate-400)"
    }
  },
  {
    ".ts-row-body": {
      "display": "grid",
      "minWidth": "0",
      "gap": "3px"
    }
  },
  {
    ".ts-row-body small": {
      "fontSize": "12px",
      "fontWeight": "700",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-row-body strong": {
      "fontSize": "14px",
      "color": "var(--color-slate-900)",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".ts-row-body em": {
      "display": "flex",
      "alignItems": "center",
      "gap": "3px",
      "fontSize": "12px",
      "fontStyle": "normal",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-row-body em svg": {
      "fontSize": "14px"
    }
  },
  {
    ".ts-side-empty,.ts-empty": {
      "color": "var(--color-slate-500)",
      "fontSize": "14px",
      "textAlign": "center",
      "padding": "32px 8px"
    }
  },
  {
    ".ts-month-grid": {
      "border": "1px solid var(--color-slate-100)",
      "borderRadius": "14px",
      "overflow": "auto"
    }
  },
  {
    ".ts-month-head,.ts-month-days": {
      "display": "grid",
      "gridTemplateColumns": "repeat(7,minmax(110px,1fr))",
      "minWidth": "770px"
    }
  },
  {
    ".ts-month-head strong": {
      "padding": "14px",
      "textAlign": "center",
      "background": "var(--color-accent-soft)",
      "fontSize": "13px"
    }
  },
  {
    ".ts-month-cell": {
      "minHeight": "105px",
      "borderTop": "1px solid var(--color-slate-100)",
      "borderRight": "1px solid var(--color-slate-100)",
      "padding": "6px"
    }
  },
  {
    ".ts-month-cell.outside": {
      "background": "var(--color-accent-soft)"
    }
  },
  {
    ".ts-date-number": {
      "width": "29px",
      "height": "29px",
      "borderRadius": "9px",
      "fontSize": "12px",
      "fontWeight": "700",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-date-number.today": {
      "background": "var(--color-control-active)",
      "color": "white"
    }
  },
  {
    ".ts-month-lesson": {
      "display": "block",
      "width": "100%",
      "textAlign": "left",
      "padding": "5px",
      "borderRadius": "6px",
      "marginTop": "3px",
      "fontSize": "11px",
      "fontWeight": "700",
      "overflow": "hidden",
      "textOverflow": "ellipsis",
      "whiteSpace": "nowrap"
    }
  },
  {
    ".ts-list": {
      "display": "grid",
      "gap": "16px"
    }
  },
  {
    ".ts-list-day": {
      "border": "1px solid var(--color-slate-100)",
      "borderRadius": "14px",
      "padding": "14px"
    }
  },
  {
    ".ts-list-day h3": {
      "fontWeight": "800",
      "fontSize": "14px"
    }
  },
  {
    ".ts-list-day h3 span": {
      "color": "var(--color-slate-400)",
      "fontWeight": "500",
      "marginLeft": "5px"
    }
  },
  {
    ".ts-detail": {
      "padding": "20px 24px 24px",
      "display": "grid",
      "gap": "13px"
    }
  },
  {
    ".ts-detail > div": {
      "display": "flex",
      "justifyContent": "space-between",
      "gap": "15px",
      "borderBottom": "1px solid var(--color-slate-100)",
      "paddingBottom": "12px",
      "fontSize": "14px"
    }
  },
  {
    ".ts-detail > div span": {
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".ts-detail > div strong": {
      "textAlign": "right"
    }
  },
  {
    ".ts-detail-action": {
      "background": "var(--color-control-active)",
      "color": "white",
      "textAlign": "center",
      "padding": "12px",
      "borderRadius": "12px",
      "fontWeight": "700"
    }
  },
  {
    ".ts-detail-action:hover": {
      "background": "var(--color-control-active-hover)"
    }
  },
  {
    ".ts-detail-note": {
      "padding": "12px",
      "borderRadius": "10px",
      "color": "var(--color-slate-500)",
      "background": "var(--color-slate-100)",
      "fontSize": "13px"
    }
  },
  {
    ".ts-loading": {
      "display": "flex",
      "justifyContent": "center",
      "alignItems": "center",
      "gap": "10px",
      "padding": "80px 10px",
      "color": "var(--color-slate-500)",
      "fontSize": "14px"
    }
  },
  {
    ".ts-loading i": {
      "width": "20px",
      "height": "20px",
      "border": "2px solid var(--color-accent-soft)",
      "borderTopColor": "var(--color-action-primary)",
      "borderRadius": "50%",
      "animation": "ts-spin .8s linear infinite"
    }
  },
  {
    ".ts-notice": {
      "color": "var(--color-rose-700)",
      "background": "var(--color-rose-50)",
      "borderRadius": "12px",
      "padding": "12px",
      "marginBottom": "12px",
      "fontSize": "13px"
    }
  },
  {
    ".ts-notice button": {
      "textDecoration": "underline",
      "fontWeight": "700"
    }
  },
  {
    "@keyframes ts-spin": {
      "to": {
        "transform": "rotate(360deg)"
      }
    }
  },
  {
    "@media (max-width:1300px)": {
      ".ts-layout": {
        "gridTemplateColumns": "minmax(0,1fr) 280px"
      },
      ".ts-stats": {
        "gridTemplateColumns": "repeat(2,minmax(0,1fr))"
      },
      ".ts-stat": {
        "padding": "15px"
      }
    }
  },
  {
    "@media (max-width:900px)": {
      ".ts-layout": {
        "gridTemplateColumns": "1fr"
      },
      ".ts-sidebar": {
        "gridTemplateColumns": "repeat(2,minmax(0,1fr))"
      },
      ".ts-side-card": {
        "padding": "18px"
      }
    }
  },
  {
    "@media (max-width:600px)": {
      ".teacher-schedule": {
        "padding": "0 12px 24px"
      },
      ".ts-heading": {
        "marginBottom": "16px"
      },
      ".ts-heading h1": {
        "fontSize": "25px"
      },
      ".ts-heading span": {
        "fontSize": "13px"
      },
      ".ts-stats": {
        "gap": "10px"
      },
      ".ts-stat": {
        "gap": "9px",
        "padding": "13px 10px",
        "borderRadius": "15px"
      },
      ".ts-stat .ts-icon": {
        "width": "39px",
        "height": "39px",
        "borderRadius": "11px"
      },
      ".ts-stat .ts-icon svg": {
        "fontSize": "21px"
      },
      ".ts-stat > div > span": {
        "fontSize": "12px"
      },
      ".ts-stat strong": {
        "fontSize": "21px"
      },
      ".ts-board": {
        "padding": "12px",
        "borderRadius": "16px"
      },
      ".ts-tabs": {
        "width": "100%"
      },
      ".ts-tabs button": {
        "flex": "1",
        "padding": "8px 10px",
        "fontSize": "12px"
      },
      ".ts-period-nav": {
        "width": "100%"
      },
      ".ts-sidebar": {
        "gridTemplateColumns": "1fr"
      },
      ".ts-calendar-grid button": {
        "maxHeight": "45px"
      },
      ".ts-side-card": {
        "borderRadius": "16px"
      }
    }
  }
] as Interpolation<Theme>
