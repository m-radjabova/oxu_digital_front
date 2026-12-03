import type { Interpolation, Theme } from '@emotion/react'

// Material UI global styles preserve the existing responsive layout.
export const availabilityStyles = [
  {
    ".availability-page": {
      "maxWidth": "1800px",
      "margin": "auto",
      "padding": "0 12px 32px",
      "color": "var(--color-brand-900)"
    }
  },
  {
    ".av-heading": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "gap": "16px",
      "marginBottom": "25px"
    }
  },
  {
    ".av-heading p": {
      "margin": "0 0 6px",
      "color": "var(--color-brand-600)",
      "fontSize": "12px",
      "fontWeight": "800",
      "letterSpacing": ".12em"
    }
  },
  {
    ".av-heading h1": {
      "margin": "0",
      "fontSize": "clamp(26px,3vw,34px)",
      "fontWeight": "800",
      "letterSpacing": "-.035em",
      "color": "var(--color-brand-900)"
    }
  },
  {
    ".av-heading span": {
      "display": "block",
      "marginTop": "5px",
      "fontSize": "14px",
      "color": "var(--color-slate-500)"
    }
  },
  {
    ".av-current": {
      "padding": "10px 16px",
      "border": "1px solid var(--color-brand-200)",
      "borderRadius": "12px",
      "color": "var(--color-brand-800)",
      "background": "var(--color-surface)",
      "fontSize": "13px",
      "fontWeight": "700"
    }
  },
  {
    ".av-current:hover": {
      "background": "var(--color-brand-50)"
    }
  },
  {
    ".av-layout": {
      "display": "grid",
      "gridTemplateColumns": "minmax(0,1fr) 290px",
      "alignItems": "start",
      "gap": "20px"
    }
  },
  {
    ".av-main": {
      "minWidth": "0"
    }
  },
  {
    ".av-toolbar": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "flexWrap": "wrap",
      "gap": "14px",
      "marginBottom": "20px"
    }
  },
  {
    ".av-week-nav": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "gap": "20px",
      "minWidth": "270px",
      "border": "1px solid var(--color-brand-100)",
      "borderRadius": "var(--radius-control)",
      "padding": "4px",
      "background": "var(--color-surface)",
      "boxShadow": "none"
    }
  },
  {
    ".av-week-nav strong": {
      "fontSize": "13px",
      "textAlign": "center"
    }
  },
  {
    ".av-week-nav button": {
      "display": "grid",
      "placeItems": "center",
      "width": "44px",
      "height": "44px",
      "borderRadius": "10px",
      "color": "var(--color-brand-600)"
    }
  },
  {
    ".av-week-nav button:hover": {
      "background": "var(--color-brand-50)"
    }
  },
  {
    ".av-tabs": {
      "display": "flex",
      "gap": "5px",
      "padding": "4px",
      "borderRadius": "14px",
      "background": "var(--color-brand-50)"
    }
  },
  {
    ".av-tabs button": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "center",
      "gap": "8px",
      "padding": "10px 15px",
      "minHeight": "44px",
      "borderRadius": "10px",
      "whiteSpace": "nowrap",
      "color": "var(--color-slate-500)",
      "fontSize": "13px",
      "fontWeight": "700"
    }
  },
  {
    ".av-tabs button svg": {
      "fontSize": "19px"
    }
  },
  {
    ".av-tabs button.active": {
      "color": "var(--color-control-active-text)",
      "background": "var(--color-control-active)",
      "boxShadow": "0 4px 12px color-mix(in srgb, var(--color-control-active) 25%, transparent)"
    }
  },
  {
    ".av-board,.av-selected": {
      "border": "1px solid var(--color-brand-100)",
      "background": "var(--color-surface)",
      "borderRadius": "20px",
      "boxShadow": "0 10px 28px color-mix(in srgb, var(--color-brand-800) 6.3%, transparent)"
    }
  },
  {
    ".av-board": {
      "padding": "16px",
      "overflow": "hidden"
    }
  },
  {
    ".av-table-scroll": {
      "overflowX": "auto",
      "border": "1px solid var(--color-brand-100)",
      "borderRadius": "13px"
    }
  },
  {
    ".av-table": {
      "width": "100%",
      "minWidth": "850px",
      "tableLayout": "fixed",
      "borderCollapse": "separate",
      "borderSpacing": "0"
    }
  },
  {
    ".av-table th,.av-table td": {
      "borderBottom": "1px solid var(--color-brand-100)",
      "borderRight": "1px solid var(--color-brand-100)"
    }
  },
  {
    ".av-table tr > :last-child": {
      "borderRight": "0"
    }
  },
  {
    ".av-table tbody tr:last-child > *": {
      "borderBottom": "0"
    }
  },
  {
    ".av-table thead th": {
      "background": "var(--color-brand-50)",
      "padding": "15px 5px",
      "fontSize": "13px",
      "color": "var(--color-brand-900)"
    }
  },
  {
    ".av-table thead th:first-child": {
      "width": "128px"
    }
  },
  {
    ".av-table thead small": {
      "display": "block",
      "marginTop": "4px",
      "fontSize": "12px",
      "fontWeight": "500",
      "color": "var(--color-slate-400)"
    }
  },
  {
    ".av-table tbody th": {
      "padding": "6px"
    }
  },
  {
    ".av-table tbody th div": {
      "minHeight": "83px",
      "display": "flex",
      "flexDirection": "column",
      "justifyContent": "center",
      "alignItems": "center",
      "borderRadius": "10px",
      "background": "var(--color-brand-50)",
      "whiteSpace": "nowrap",
      "fontSize": "12px",
      "color": "var(--color-brand-800)"
    }
  },
  {
    ".av-table tbody th small": {
      "marginTop": "5px",
      "fontSize": "12px",
      "color": "var(--color-slate-400)",
      "fontWeight": "500"
    }
  },
  {
    ".av-table td": {
      "height": "95px",
      "padding": "5px",
      "verticalAlign": "top"
    }
  },
  {
    ".av-free-cell": {
      "display": "grid",
      "placeItems": "center",
      "width": "100%",
      "minHeight": "83px",
      "border": "1px dashed transparent",
      "borderRadius": "10px",
      "color": "var(--color-brand-400)",
      "transition": "all .18s"
    }
  },
  {
    ".av-free-cell svg": {
      "fontSize": "28px"
    }
  },
  {
    ".av-free-cell:hover": {
      "borderColor": "var(--color-amber-400)",
      "background": "var(--color-amber-50)",
      "color": "var(--color-amber-700)"
    }
  },
  {
    ".av-busy-cell": {
      "position": "relative",
      "display": "flex",
      "alignItems": "flex-start",
      "gap": "7px",
      "width": "100%",
      "minHeight": "83px",
      "padding": "12px 8px",
      "textAlign": "left",
      "border": "1px solid var(--color-amber-400)",
      "borderRadius": "11px",
      "background": "var(--color-amber-100)",
      "color": "var(--color-amber-700)"
    }
  },
  {
    ".av-busy-cell > svg:first-child": {
      "flex": "none",
      "fontSize": "20px",
      "color": "var(--color-amber-500)"
    }
  },
  {
    ".av-busy-cell span": {
      "display": "grid",
      "gap": "6px",
      "minWidth": "0"
    }
  },
  {
    ".av-busy-cell strong": {
      "fontSize": "13px",
      "color": "var(--color-amber-700)"
    }
  },
  {
    ".av-busy-cell small": {
      "fontSize": "11px"
    }
  },
  {
    ".av-busy-cell .av-close": {
      "position": "absolute",
      "top": "5px",
      "right": "5px",
      "fontSize": "16px",
      "color": "var(--color-amber-700)"
    }
  },
  {
    ".av-busy-cell:hover": {
      "background": "var(--color-amber-100)"
    }
  },
  {
    ".av-lesson": {
      "display": "flex",
      "alignItems": "flex-start",
      "gap": "8px",
      "minHeight": "83px",
      "padding": "10px 8px",
      "borderRadius": "10px",
      "background": "var(--color-brand-50)",
      "color": "var(--color-brand-800)"
    }
  },
  {
    ".av-lesson.practice": {
      "background": "var(--color-brand-50)",
      "color": "var(--color-violet-500)"
    }
  },
  {
    ".av-lesson.lab": {
      "background": "var(--color-green-100)",
      "color": "var(--color-green-700)"
    }
  },
  {
    ".av-lesson > span": {
      "flex": "none",
      "display": "grid",
      "placeItems": "center",
      "width": "27px",
      "height": "27px",
      "borderRadius": "8px",
      "background": "color-mix(in srgb, var(--color-slate-50) 62.7%, transparent)"
    }
  },
  {
    ".av-lesson svg": {
      "fontSize": "17px"
    }
  },
  {
    ".av-lesson strong": {
      "display": "block",
      "fontSize": "12px",
      "lineHeight": "1.35",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".av-lesson small": {
      "display": "block",
      "marginTop": "6px",
      "fontSize": "11px",
      "lineHeight": "1.3",
      "color": "var(--color-slate-500)",
      "overflowWrap": "anywhere"
    }
  },
  {
    ".av-footer": {
      "display": "flex",
      "justifyContent": "space-between",
      "alignItems": "center",
      "flexWrap": "wrap",
      "gap": "16px",
      "padding": "20px 3px 3px"
    }
  },
  {
    ".av-legend": {
      "display": "flex",
      "flexWrap": "wrap",
      "gap": "16px",
      "color": "var(--color-slate-500)",
      "fontSize": "12px",
      "fontWeight": "600"
    }
  },
  {
    ".av-legend span": {
      "display": "flex",
      "alignItems": "center",
      "gap": "7px"
    }
  },
  {
    ".av-legend i": {
      "width": "16px",
      "height": "16px",
      "borderRadius": "5px",
      "border": "1px solid var(--color-brand-200)",
      "background": "var(--color-surface)"
    }
  },
  {
    ".av-legend i.lesson": {
      "background": "var(--color-brand-100)",
      "borderColor": "var(--color-brand-200)"
    }
  },
  {
    ".av-legend i.busy": {
      "background": "var(--color-amber-100)",
      "borderColor": "var(--color-amber-400)"
    }
  },
  {
    ".av-actions": {
      "display": "flex",
      "gap": "9px"
    }
  },
  {
    ".av-actions button": {
      "minHeight": "42px",
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "center",
      "gap": "7px",
      "borderRadius": "11px",
      "padding": "9px 17px",
      "fontSize": "13px",
      "fontWeight": "700"
    }
  },
  {
    ".av-actions svg": {
      "fontSize": "19px"
    }
  },
  {
    ".av-clear": {
      "border": "1px solid var(--color-brand-200)",
      "color": "var(--color-brand-800)",
      "background": "var(--color-surface)"
    }
  },
  {
    ".av-clear:hover:not(:disabled)": {
      "background": "var(--color-brand-50)"
    }
  },
  {
    ".av-save": {
      "color": "var(--color-control-active-text)",
      "background": "var(--color-control-active)"
    }
  },
  {
    ".av-save:hover:not(:disabled)": {
      "background": "var(--color-control-active-hover)"
    }
  },
  {
    ".availability-page button:disabled": {
      "opacity": ".52",
      "cursor": "not-allowed"
    }
  },
  {
    ".av-unsaved": {
      "margin": "10px 3px 0",
      "color": "var(--color-amber-700)",
      "fontSize": "12px"
    }
  },
  {
    ".av-sidebar": {
      "display": "grid",
      "gap": "20px"
    }
  },
  {
    ".av-note": {
      "padding": "22px",
      "borderRadius": "20px",
      "background": "var(--color-brand-50)",
      "border": "1px solid var(--color-brand-100)",
      "color": "var(--color-brand-800)"
    }
  },
  {
    ".av-note h2,.av-selected h2": {
      "display": "flex",
      "alignItems": "center",
      "gap": "9px",
      "margin": "0",
      "color": "var(--color-brand-900)",
      "fontSize": "16px",
      "fontWeight": "800"
    }
  },
  {
    ".av-note h2 svg": {
      "color": "var(--color-brand-600)"
    }
  },
  {
    ".av-note ul": {
      "display": "grid",
      "gap": "12px",
      "paddingLeft": "20px",
      "margin": "17px 0 0",
      "fontSize": "13px",
      "lineHeight": "1.55"
    }
  },
  {
    ".av-selected": {
      "padding": "20px"
    }
  },
  {
    ".av-selected h2 svg": {
      "color": "var(--color-brand-800)",
      "flex": "none"
    }
  },
  {
    ".av-selected h2 span": {
      "fontSize": "13px",
      "color": "var(--color-brand-600)",
      "whiteSpace": "nowrap"
    }
  },
  {
    ".av-selected-list": {
      "display": "grid",
      "gap": "8px",
      "marginTop": "17px"
    }
  },
  {
    ".av-selected-row": {
      "display": "flex",
      "alignItems": "center",
      "gap": "10px",
      "padding": "11px",
      "borderRadius": "12px",
      "background": "var(--color-brand-50)"
    }
  },
  {
    ".av-selected-icon": {
      "display": "grid",
      "placeItems": "center",
      "width": "36px",
      "height": "36px",
      "flex": "none",
      "borderRadius": "10px",
      "background": "var(--color-brand-100)",
      "color": "var(--color-brand-800)"
    }
  },
  {
    ".av-selected-icon svg": {
      "fontSize": "20px"
    }
  },
  {
    ".av-selected-row > div": {
      "minWidth": "0",
      "flex": "1"
    }
  },
  {
    ".av-selected-row strong,.av-selected-row small": {
      "display": "block"
    }
  },
  {
    ".av-selected-row strong": {
      "fontSize": "12px",
      "color": "var(--color-brand-900)"
    }
  },
  {
    ".av-selected-row small": {
      "marginTop": "4px",
      "color": "var(--color-slate-500)",
      "fontSize": "11px"
    }
  },
  {
    ".av-selected-row button": {
      "display": "grid",
      "placeItems": "center",
      "width": "32px",
      "height": "32px",
      "borderRadius": "8px",
      "color": "var(--color-red-500)"
    }
  },
  {
    ".av-selected-row button:hover": {
      "background": "var(--color-red-50)"
    }
  },
  {
    ".av-selected-row button svg": {
      "fontSize": "20px"
    }
  },
  {
    ".av-empty": {
      "padding": "25px 5px 10px",
      "color": "var(--color-slate-400)",
      "textAlign": "center",
      "fontSize": "13px"
    }
  },
  {
    ".av-list": {
      "display": "grid",
      "gridTemplateColumns": "repeat(2,minmax(0,1fr))",
      "gap": "12px"
    }
  },
  {
    ".av-list-day": {
      "border": "1px solid var(--color-brand-100)",
      "borderRadius": "13px",
      "padding": "14px"
    }
  },
  {
    ".av-list-day h3": {
      "margin": "0 0 8px",
      "fontSize": "14px",
      "fontWeight": "800"
    }
  },
  {
    ".av-list-day h3 span": {
      "marginLeft": "5px",
      "color": "var(--color-slate-400)",
      "fontSize": "12px",
      "fontWeight": "500"
    }
  },
  {
    ".av-list-row": {
      "display": "flex",
      "alignItems": "center",
      "justifyContent": "space-between",
      "gap": "10px",
      "padding": "9px 0",
      "borderTop": "1px solid var(--color-brand-50)"
    }
  },
  {
    ".av-list-row > span:first-child": {
      "display": "grid",
      "gap": "3px",
      "whiteSpace": "nowrap"
    }
  },
  {
    ".av-list-row strong": {
      "fontSize": "12px"
    }
  },
  {
    ".av-list-row small": {
      "color": "var(--color-slate-400)",
      "fontSize": "11px"
    }
  },
  {
    ".av-list-row button": {
      "borderRadius": "8px",
      "padding": "7px 10px",
      "background": "var(--color-brand-50)",
      "color": "var(--color-slate-500)",
      "fontSize": "12px",
      "fontWeight": "700"
    }
  },
  {
    ".av-list-row button.selected": {
      "background": "var(--color-amber-100)",
      "color": "var(--color-amber-700)"
    }
  },
  {
    ".av-list-lesson": {
      "maxWidth": "60%",
      "color": "var(--color-brand-600)",
      "textAlign": "right",
      "fontSize": "12px",
      "fontWeight": "700"
    }
  },
  {
    ".av-loading": {
      "display": "flex",
      "justifyContent": "center",
      "alignItems": "center",
      "gap": "10px",
      "padding": "90px 10px",
      "color": "var(--color-slate-500)",
      "fontSize": "14px"
    }
  },
  {
    ".av-loading i,.av-spinner": {
      "width": "18px",
      "height": "18px",
      "border": "2px solid var(--color-brand-200)",
      "borderTopColor": "var(--color-brand-800)",
      "borderRadius": "50%",
      "animation": "av-spin .8s linear infinite"
    }
  },
  {
    ".av-spinner": {
      "borderColor": "color-mix(in srgb, var(--color-slate-50) 43.9%, transparent)",
      "borderTopColor": "#fff"
    }
  },
  {
    ".av-error": {
      "padding": "12px",
      "marginBottom": "14px",
      "borderRadius": "12px",
      "background": "var(--color-red-50)",
      "color": "var(--color-red-700)",
      "fontSize": "13px"
    }
  },
  {
    ".av-error button": {
      "fontWeight": "700",
      "textDecoration": "underline"
    }
  },
  {
    "@keyframes av-spin": {
      "to": {
        "transform": "rotate(360deg)"
      }
    }
  },
  {
    "@media (max-width:1200px)": {
      ".av-layout": {
        "gridTemplateColumns": "minmax(0,1fr) 290px",
        "gap": "20px"
      },
      ".av-toolbar": {
        "alignItems": "stretch"
      },
      ".av-tabs": {
        "flex": "1"
      },
      ".av-tabs button": {
        "flex": "1",
        "minHeight": "44px"
      }
    }
  },
  {
    "@media (max-width:900px)": {
      ".av-layout": {
        "gridTemplateColumns": "1fr",
        "gap": "20px"
      },
      ".av-sidebar": {
        "gridTemplateColumns": "repeat(2,minmax(0,1fr))"
      }
    }
  },
  {
    "@media (max-width:600px)": {
      ".availability-page": {
        "padding": "0 12px 24px"
      },
      ".av-heading": {
        "marginBottom": "17px"
      },
      ".av-heading h1": {
        "fontSize": "25px"
      },
      ".av-heading span": {
        "fontSize": "13px"
      },
      ".av-week-nav": {
        "width": "100%",
        "boxShadow": "none",
        "borderRadius": "var(--radius-control)"
      },
      ".av-tabs": {
        "width": "100%"
      },
      ".av-tabs button": {
        "padding": "9px",
        "fontSize": "12px",
        "minHeight": "44px"
      },
      ".av-board": {
        "padding": "10px",
        "borderRadius": "16px"
      },
      ".av-footer": {
        "alignItems": "stretch"
      },
      ".av-actions": {
        "width": "100%"
      },
      ".av-actions button": {
        "flex": "1"
      },
      ".av-sidebar,.av-list": {
        "gridTemplateColumns": "1fr"
      },
      ".av-note,.av-selected": {
        "borderRadius": "16px",
        "padding": "17px"
      }
    }
  }
] as Interpolation<Theme>
