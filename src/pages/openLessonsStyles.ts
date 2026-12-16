export const openLessonStyles = {
  ".ol-page": {
    "color": "var(--color-slate-800)",
    "paddingTop": "0",
    "display": "flow-root"
  },
  ".ol-page>section:first-child": {
    "marginTop": "0"
  },
  ".ol-page>.ol-panel,.ol-page>.ol-guide": {
    "minWidth": "0"
  },
  ".ol-panel": {
    "overflow": "hidden"
  },
  ".ol-guide": {
    "display": "grid",
    "gridTemplateColumns": "1fr 1fr",
    "gap": "24px",
    "padding": "24px",
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "var(--radius-panel)",
    "background": "var(--color-surface)",
    "position": "relative",
    "overflow": "hidden"
  },
  ".ol-guide h2": {
    "fontSize": "22px",
    "fontWeight": "600",
    "margin": "8px 0"
  },
  ".ol-guide>div>p": {
    "fontSize": "14px",
    "lineHeight": "1.8",
    "color": "var(--color-slate-500)",
    "maxWidth": "480px",
    "marginBottom": "22px"
  },
  ".ol-eyebrow": {
    "fontSize": "10px",
    "letterSpacing": ".14em",
    "color": "var(--color-brand-600)",
    "fontWeight": "800"
  },
  ".ol-steps": {
    "display": "grid",
    "gap": "12px",
    "alignContent": "center"
  },
  ".ol-step": {
    "display": "flex",
    "gap": "14px",
    "alignItems": "center"
  },
  ".ol-step>span": {
    "display": "grid",
    "placeItems": "center",
    "width": "44px",
    "height": "44px",
    "borderRadius": "14px",
    "background": "var(--color-surface)",
    "color": "var(--color-brand-600)",
    "border": "1px solid var(--color-brand-100)",
    "flexShrink": "0"
  },
  ".ol-step small": {
    "fontSize": "13px",
    "fontWeight": "750"
  },
  ".ol-step p": {
    "fontSize": "12px",
    "color": "var(--color-slate-500)",
    "marginTop": "3px"
  },
  ".ol-stat": {
    "position": "relative",
    "padding": "12px 14px !important",
    "display": "grid",
    "gridTemplateColumns": "36px minmax(0,1fr)",
    "alignContent": "center",
    "columnGap": "12px",
    "rowGap": "2px"
  },
  ".ol-stat-icon": {
    "display": "grid",
    "placeItems": "center",
    "gridRow": "1 / span 2",
    "alignSelf": "center",
    "width": "36px",
    "height": "36px",
    "borderRadius": "10px",
    "marginBottom": "0",
    "background": "var(--color-brand-50)",
    "color": "var(--color-brand-600)"
  },
  ".ol-stat-1 .ol-stat-icon": {
    "background": "var(--color-amber-100)",
    "color": "var(--color-amber-700)"
  },
  ".ol-stat-2 .ol-stat-icon": {
    "background": "var(--color-green-100)",
    "color": "var(--color-green-700)"
  },
  ".ol-stat-3 .ol-stat-icon": {
    "background": "var(--color-amber-100)",
    "color": "var(--color-amber-500)"
  },
  ".ol-stat-4 .ol-stat-icon": {
    "background": "var(--color-slate-100)",
    "color": "var(--color-slate-600)"
  },
  ".ol-badge": {
    "display": "inline-flex",
    "alignItems": "center",
    "gap": "5px",
    "borderRadius": "9px",
    "padding": "6px 9px",
    "fontSize": "11px",
    "fontWeight": "700",
    "lineHeight": "1.4",
    "whiteSpace": "normal"
  },
  ".ol-badge svg": {
    "width": "15px",
    "height": "15px",
    "flexShrink": "0"
  },
  ".ol-kind-open": {
    "background": "var(--color-slate-100)",
    "color": "var(--color-slate-600)"
  },
  ".ol-kind-offsite": {
    "background": "var(--color-slate-100)",
    "color": "var(--color-slate-600)"
  },
  ".ol-kind-binary": {
    "background": "var(--color-slate-100)",
    "color": "var(--color-slate-600)"
  },
  ".ol-status-pending": {
    "background": "var(--color-amber-50)",
    "color": "var(--color-amber-700)"
  },
  ".ol-status-permitted": {
    "background": "var(--color-brand-50)",
    "color": "var(--color-brand-700)"
  },
  ".ol-status-report_review": {
    "background": "var(--color-amber-50)",
    "color": "var(--color-amber-700)"
  },
  ".ol-status-approved": {
    "background": "var(--color-emerald-50)",
    "color": "var(--color-emerald-700)"
  },
  ".ol-status-rejected": {
    "background": "var(--color-rose-50)",
    "color": "var(--color-rose-700)"
  },
  ".ol-page table": {
    "borderCollapse": "separate",
    "borderSpacing": "0"
  },
  ".ol-page th": {
    "fontSize": "11px",
    "letterSpacing": ".02em",
    "padding": "15px 12px",
    "background": "var(--color-slate-50)",
    "whiteSpace": "nowrap"
  },
  ".ol-page td": {
    "padding": "18px 12px",
    "verticalAlign": "middle"
  },
  ".ol-page td:first-child": {
    "minWidth": "220px",
    "maxWidth": "320px"
  },
  ".ol-page td:first-child p": {
    "fontSize": "12px",
    "lineHeight": "1.6",
    "marginTop": "5px"
  },
  ".ol-page tbody tr:hover": {
    "background": "var(--color-brand-50)"
  },
  ".ol-page td button:not([aria-label])": {
    "display": "inline-flex",
    "alignItems": "center",
    "gap": "5px",
    "fontSize": "12px",
    "whiteSpace": "nowrap",
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "9px",
    "padding": "7px 10px"
  },
  ".ol-page input,.ol-page select,.ol-drawer input,.ol-drawer select,.ol-drawer textarea": {
    "borderColor": "var(--color-slate-200)",
    "background": "var(--color-surface)",
    "color": "var(--color-slate-800)",
    "outline": "none",
    "transition": "border-color .2s,box-shadow .2s"
  },
  ".ol-page input:focus,.ol-page select:focus,.ol-drawer input:focus,.ol-drawer select:focus,.ol-drawer textarea:focus": {
    "borderColor": "var(--color-brand-400)",
    "boxShadow": "0 0 0 3px var(--color-brand-50)"
  },
  ".ol-drawer-body": {
    "padding": "24px"
  },
  ".ol-drawer-body form": {
    "gap": "22px"
  },
  ".ol-drawer input[type=file]": {
    "padding": "18px",
    "borderStyle": "dashed",
    "background": "var(--color-slate-50)"
  },
  ".ol-drawer input::file-selector-button": {
    "border": "0",
    "borderRadius": "8px",
    "padding": "8px 12px",
    "marginRight": "12px",
    "color": "var(--color-brand-700)",
    "background": "var(--color-brand-100)",
    "cursor": "pointer"
  },
  ".ol-drawer dl>div": {
    "borderColor": "var(--color-slate-100)",
    "gap": "12px",
    "padding": "12px 0"
  },
  ".ol-drawer dd": {
    "overflowWrap": "anywhere"
  },
  ".ol-type-icon": {
    "display": "grid",
    "placeItems": "center",
    "width": "42px",
    "height": "42px",
    "borderRadius": "12px"
  },
  ".ol-pagination": {
    "display": "flex",
    "justifyContent": "space-between",
    "alignItems": "center",
    "gap": "12px",
    "marginTop": "20px",
    "fontSize": "12px",
    "color": "var(--color-slate-500)",
    "paddingTop": "16px",
    "borderTop": "1px solid var(--color-slate-100)"
  },
  ".ol-pagination div": {
    "display": "flex",
    "gap": "8px"
  },
  ".ol-pagination button": {
    "padding": "8px 14px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "10px",
    "background": "var(--color-surface)",
    "color": "var(--color-slate-700)",
    "fontWeight": "650"
  },
  ".ol-pagination button:disabled": {
    "opacity": ".4",
    "cursor": "not-allowed"
  },
  ".ol-empty": {
    "textAlign": "center",
    "padding": "48px 16px",
    "color": "var(--color-slate-500)",
    "fontSize": "13px"
  },
  ".ol-empty svg": {
    "fontSize": "40px",
    "color": "var(--color-brand-300)",
    "marginBottom": "12px"
  },
  ".ol-empty h3": {
    "fontWeight": "700",
    "fontSize": "16px",
    "color": "var(--color-slate-700)",
    "marginBottom": "6px"
  },
  ".ol-error": {
    "background": "var(--color-red-50)",
    "color": "var(--color-red-500)",
    "borderRadius": "12px",
    "padding": "12px",
    "marginBottom": "18px",
    "fontSize": "13px"
  },
  "@media (max-width:767px)": {
    ".ol-guide": {
      "gridTemplateColumns": "1fr",
      "gap": "24px",
      "padding": "24px",
      "borderRadius": "var(--radius-panel)",
      "background": "var(--color-surface)"
    },
    ".ol-guide h2": {
      "fontSize": "22px",
      "fontWeight": "600"
    },
    ".ol-drawer-body": {
      "padding": "20px 16px"
    },
    ".ol-pagination": {
      "alignItems": "flex-start",
      "flexDirection": "column"
    }
  },
  ".ol-time": {
    "display": "inline-block",
    "fontSize": "11px",
    "color": "var(--color-slate-500)",
    "marginTop": "4px",
    "whiteSpace": "nowrap"
  },
  ".ol-drawer-body form>div:last-child,.ol-drawer-body>form>div:last-child": {
    "position": "sticky",
    "bottom": "-24px",
    "padding": "16px 0",
    "marginTop": "8px",
    "background": "var(--color-surface)",
    "borderTop": "1px solid var(--color-slate-100)",
    "flexWrap": "wrap"
  },
  ".ol-drawer-body form>div:last-child>button:not(:first-child)": {
    "padding": "10px 14px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "12px",
    "fontSize": "13px",
    "fontWeight": "600"
  },
  ".ol-page button:focus-visible,.ol-drawer button:focus-visible": {
    "outline": "3px solid var(--color-brand-300)",
    "outlineOffset": "3px"
  },
  ".ol-page .ol-decision-note": {
    "maxWidth": "230px",
    "marginTop": "8px",
    "color": "var(--color-red-700)",
    "fontSize": "12px",
    "lineHeight": "1.5",
    "overflowWrap": "anywhere"
  },
  ".ol-decision-note span": {
    "fontWeight": "700"
  },
  ".ol-page tbody tr td": {
    "borderBottom": "1px solid var(--color-slate-100)"
  },
  ".ol-page tbody tr:last-child td": {
    "borderBottom": "0"
  },
  ".ol-page td:nth-last-child(2)": {
    "minWidth": "170px",
    "maxWidth": "250px"
  },
  ".ol-report-form": {
    "display": "grid",
    "gap": "22px"
  },
  ".ol-report-summary": {
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "18px",
    "background": "linear-gradient(135deg,var(--color-brand-50),var(--color-surface))",
    "padding": "18px"
  },
  ".ol-report-summary-title": {
    "display": "flex",
    "alignItems": "center",
    "gap": "12px"
  },
  ".ol-report-summary-title>span:first-child": {
    "display": "grid",
    "placeItems": "center",
    "flexShrink": "0",
    "width": "42px",
    "height": "42px",
    "borderRadius": "12px",
    "background": "var(--color-surface)",
    "color": "var(--color-brand-600)"
  },
  ".ol-report-summary-title>div": {
    "flex": "1",
    "minWidth": "0"
  },
  ".ol-report-summary-title small": {
    "fontSize": "10px",
    "fontWeight": "800",
    "letterSpacing": ".1em",
    "color": "var(--color-brand-600)"
  },
  ".ol-report-summary-title h3": {
    "fontSize": "16px",
    "fontWeight": "750",
    "marginTop": "3px"
  },
  ".ol-report-summary dl": {
    "display": "grid",
    "gap": "8px",
    "margin": "16px 0 0",
    "paddingTop": "14px",
    "borderTop": "1px solid var(--color-brand-100)"
  },
  ".ol-report-summary dl>div": {
    "display": "grid",
    "gridTemplateColumns": "110px minmax(0,1fr)",
    "gap": "10px",
    "border": "0",
    "padding": "0",
    "fontSize": "12px",
    "lineHeight": "1.5"
  },
  ".ol-report-summary dt": {
    "color": "var(--color-slate-500)"
  },
  ".ol-report-summary dd": {
    "fontWeight": "650",
    "color": "var(--color-slate-800)"
  },
  ".ol-report-heading h3": {
    "fontSize": "16px",
    "fontWeight": "750"
  },
  ".ol-report-heading p,.ol-report-help": {
    "fontSize": "12px",
    "lineHeight": "1.6",
    "color": "var(--color-slate-500)",
    "marginTop": "6px"
  },
  ".ol-report-label": {
    "display": "block",
    "fontSize": "14px",
    "fontWeight": "600",
    "color": "var(--color-slate-700)",
    "marginBottom": "7px"
  },
  ".ol-upload": {
    "position": "relative",
    "display": "flex",
    "alignItems": "center",
    "gap": "14px",
    "padding": "17px",
    "border": "1.5px dashed var(--color-brand-200)",
    "borderRadius": "14px",
    "background": "var(--color-brand-50)",
    "cursor": "pointer"
  },
  ".ol-upload:focus-within": {
    "outline": "3px solid var(--color-brand-200)",
    "outlineOffset": "2px"
  },
  ".ol-upload input[type=file]": {
    "position": "absolute",
    "width": "1px",
    "height": "1px",
    "opacity": "0",
    "overflow": "hidden",
    "padding": "0"
  },
  ".ol-upload-icon": {
    "display": "grid",
    "placeItems": "center",
    "width": "42px",
    "height": "42px",
    "flexShrink": "0",
    "borderRadius": "12px",
    "background": "var(--color-surface)",
    "color": "var(--color-brand-600)"
  },
  ".ol-upload-copy": {
    "display": "grid",
    "gap": "4px",
    "minWidth": "0"
  },
  ".ol-upload-copy strong": {
    "fontSize": "13px",
    "overflowWrap": "anywhere",
    "color": "var(--color-brand-700)"
  },
  ".ol-upload-copy small": {
    "fontSize": "12px",
    "color": "var(--color-slate-500)"
  },
  ".ol-link-field": {
    "position": "relative"
  },
  ".ol-link-field>svg": {
    "position": "absolute",
    "top": "50%",
    "left": "12px",
    "transform": "translateY(-50%)",
    "fontSize": "19px",
    "color": "var(--color-slate-400)",
    "pointerEvents": "none"
  },
  ".ol-link-field input": {
    "paddingLeft": "40px"
  },
  ".ol-report-actions": {
    "display": "flex",
    "gap": "10px",
    "flexWrap": "wrap",
    "paddingTop": "18px",
    "borderTop": "1px solid var(--color-slate-100)"
  },
  ".ol-report-actions button+button": {
    "padding": "10px 16px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "12px",
    "fontSize": "13px",
    "fontWeight": "600"
  },
  ".tol": {
    "display": "grid",
    "gap": "20px"
  },
  ".tol-overview": {
    "display": "grid",
    "gridTemplateColumns": "minmax(0,1fr) minmax(0,1.45fr)",
    "gap": "18px"
  },
  ".tol-intro": {
    "display": "flex",
    "alignItems": "center",
    "gap": "12px",
    "padding": "18px",
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "24px",
    "background": "linear-gradient(125deg,var(--color-brand-50),var(--color-surface))",
    "overflow": "hidden"
  },
  ".tol-intro>svg": {
    "width": "34%",
    "maxWidth": "180px",
    "flexShrink": "0",
    "color": "var(--color-brand-700)"
  },
  ".tol-intro>div>span": {
    "fontSize": "9px",
    "fontWeight": "800",
    "letterSpacing": ".1em",
    "color": "var(--color-brand-600)"
  },
  ".tol-intro h2": {
    "fontSize": "19px",
    "fontWeight": "750",
    "margin": "8px 0"
  },
  ".tol-intro p": {
    "fontSize": "12px",
    "color": "var(--color-slate-500)",
    "lineHeight": "1.7"
  },
  ".tol-intro a": {
    "display": "inline-flex",
    "alignItems": "center",
    "gap": "5px",
    "color": "var(--color-brand-700)",
    "fontSize": "12px",
    "fontWeight": "750",
    "marginTop": "12px"
  },
  ".tol-intro a svg": {
    "fontSize": "17px"
  },
  ".tol-stats": {
    "display": "grid",
    "gridTemplateColumns": "repeat(4,minmax(0,1fr))",
    "gap": "10px"
  },
  ".tol-stat": {
    "padding": "20px 16px",
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "22px",
    "background": "var(--color-surface)",
    "boxShadow": "0 7px 22px -16px var(--color-brand-300)"
  },
  ".tol-stat>span": {
    "display": "grid",
    "placeItems": "center",
    "width": "40px",
    "height": "40px",
    "borderRadius": "13px",
    "background": "var(--color-brand-100)",
    "color": "var(--color-brand-600)"
  },
  ".tol-stat.green>span": {
    "background": "var(--color-green-100)",
    "color": "var(--color-green-600)"
  },
  ".tol-stat.amber>span": {
    "background": "var(--color-amber-100)",
    "color": "var(--color-amber-500)"
  },
  ".tol-stat.rose>span": {
    "background": "var(--color-red-50)",
    "color": "var(--color-red-500)"
  },
  ".tol-stat p": {
    "fontSize": "12px",
    "margin": "14px 0 6px",
    "color": "var(--color-slate-500)"
  },
  ".tol-stat strong": {
    "fontSize": "30px",
    "lineHeight": "1.2"
  },
  ".tol-tabs": {
    "display": "flex",
    "flexWrap": "wrap",
    "gap": "5px",
    "width": "fit-content",
    "padding": "5px",
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "16px",
    "background": "var(--color-surface)"
  },
  ".tol-tabs button": {
    "display": "flex",
    "alignItems": "center",
    "gap": "8px",
    "padding": "11px 16px",
    "borderRadius": "12px",
    "fontSize": "12px",
    "fontWeight": "700",
    "color": "var(--color-slate-600)"
  },
  ".tol-tabs button svg": {
    "fontSize": "20px"
  },
  ".tol-tabs button[aria-pressed=true],.tol-view button[aria-pressed=true]": {
    "background": "var(--color-action-primary)",
    "color": "white",
    "boxShadow": "0 4px 10px -6px var(--color-brand-600)"
  },
  ".tol-tabs button>span": {
    "opacity": ".7"
  },
  ".tol-toolbar": {
    "display": "flex",
    "gap": "12px",
    "alignItems": "center",
    "background": "var(--color-surface)",
    "border": "1px solid var(--color-slate-100)",
    "borderRadius": "18px",
    "padding": "10px"
  },
  ".tol-toolbar label": {
    "display": "flex",
    "alignItems": "center",
    "gap": "8px",
    "minWidth": "0",
    "fontSize": "12px",
    "color": "var(--color-slate-500)"
  },
  ".tol-search": {
    "flex": "1",
    "position": "relative"
  },
  ".tol-search svg": {
    "position": "absolute",
    "left": "12px",
    "fontSize": "20px"
  },
  ".tol-search input": {
    "width": "100%",
    "padding": "12px 10px 12px 40px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "12px",
    "fontSize": "12px"
  },
  ".tol-toolbar select": {
    "padding": "10px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "12px",
    "maxWidth": "200px",
    "fontSize": "12px"
  },
  ".tol-view": {
    "display": "flex",
    "gap": "4px"
  },
  ".tol-view button": {
    "padding": "9px",
    "borderRadius": "11px",
    "color": "var(--color-slate-500)"
  },
  ".tol-lessons": {
    "display": "grid",
    "gap": "12px"
  },
  ".tol-row": {
    "display": "flex",
    "alignItems": "center",
    "flexWrap": "wrap",
    "gap": "20px",
    "padding": "22px",
    "border": "1px solid var(--color-slate-100)",
    "borderRadius": "20px",
    "background": "var(--color-surface)",
    "boxShadow": "0 6px 18px -16px var(--color-brand-400)",
    "transition": "border-color .2s"
  },
  ".tol-row:hover": {
    "borderColor": "var(--color-brand-200)"
  },
  ".tol-subject": {
    "display": "flex",
    "gap": "14px",
    "flex": "1",
    "minWidth": "230px"
  },
  ".tol-subject-icon": {
    "display": "grid",
    "placeItems": "center",
    "width": "48px",
    "height": "48px",
    "borderRadius": "15px",
    "flexShrink": "0"
  },
  ".tol-subject h3": {
    "fontSize": "14px",
    "fontWeight": "750"
  },
  ".tol-subject p": {
    "fontSize": "12px",
    "color": "var(--color-slate-500)",
    "lineHeight": "1.6",
    "margin": "4px 0 7px"
  },
  ".tol-meta": {
    "display": "flex",
    "gap": "16px",
    "fontSize": "12px",
    "flex": "1",
    "minWidth": "270px"
  },
  ".tol-meta>span": {
    "display": "flex",
    "alignItems": "center",
    "gap": "7px",
    "maxWidth": "140px",
    "overflowWrap": "anywhere"
  },
  ".tol-meta svg": {
    "fontSize": "18px",
    "flexShrink": "0",
    "color": "var(--color-slate-500)"
  },
  ".tol-meta small": {
    "display": "block",
    "marginTop": "5px",
    "color": "var(--color-slate-500)",
    "fontSize": "11px"
  },
  ".tol-progress": {
    "display": "flex",
    "listStyle": "none",
    "gap": "0",
    "flex": "1",
    "minWidth": "280px",
    "paddingLeft": "16px",
    "borderLeft": "1px solid var(--color-slate-100)"
  },
  ".tol-progress li": {
    "position": "relative",
    "flex": "1",
    "fontSize": "11px"
  },
  ".tol-progress li:before": {
    "content": "''",
    "position": "absolute",
    "top": "11px",
    "left": "26px",
    "right": "3px",
    "height": "2px",
    "background": "var(--color-slate-200)"
  },
  ".tol-progress li:last-child:before": {
    "display": "none"
  },
  ".tol-node": {
    "display": "grid",
    "placeItems": "center",
    "position": "relative",
    "width": "24px",
    "height": "24px",
    "border": "2px solid var(--color-slate-300)",
    "borderRadius": "50%",
    "background": "var(--color-surface)",
    "color": "white",
    "marginBottom": "8px"
  },
  ".tol-node svg": {
    "fontSize": "17px"
  },
  ".tol-progress strong": {
    "display": "block",
    "fontWeight": "700"
  },
  ".tol-progress small": {
    "display": "block",
    "fontSize": "10px",
    "color": "var(--color-slate-500)",
    "marginTop": "4px"
  },
  ".tol-progress .done .tol-node": {
    "background": "var(--color-green-600)",
    "borderColor": "var(--color-green-600)"
  },
  ".tol-progress .done:before": {
    "background": "var(--color-green-600)"
  },
  ".tol-progress .active .tol-node": {
    "borderColor": "var(--color-brand-600)",
    "boxShadow": "0 0 0 3px var(--color-brand-50)"
  },
  ".tol-progress .rejected .tol-node": {
    "color": "var(--color-red-500)",
    "borderColor": "var(--color-red-500)"
  },
  ".tol-progress .rejected strong": {
    "color": "var(--color-red-500)"
  },
  ".tol-actions": {
    "display": "flex",
    "gap": "7px"
  },
  ".tol-actions button": {
    "display": "grid",
    "placeItems": "center",
    "width": "36px",
    "height": "36px",
    "border": "1px solid var(--color-brand-100)",
    "borderRadius": "11px",
    "color": "var(--color-brand-700)"
  },
  ".tol-actions button:hover": {
    "background": "var(--color-brand-50)"
  },
  ".tol-actions svg": {
    "fontSize": "19px"
  },
  ".tol-note": {
    "flexBasis": "100%",
    "fontSize": "11px",
    "color": "var(--color-slate-500)",
    "padding": "10px 12px",
    "borderRadius": "10px",
    "background": "var(--color-slate-50)",
    "overflowWrap": "anywhere"
  },
  ".tol-footer": {
    "display": "flex",
    "justifyContent": "space-between",
    "alignItems": "center",
    "fontSize": "12px",
    "color": "var(--color-slate-500)",
    "gap": "12px"
  },
  ".tol-footer>div": {
    "display": "flex",
    "alignItems": "center",
    "gap": "14px"
  },
  ".tol-footer button": {
    "width": "34px",
    "height": "34px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "10px",
    "background": "var(--color-surface)",
    "fontSize": "22px"
  },
  ".tol-footer button:disabled": {
    "opacity": ".35"
  },
  ".tol-footer select": {
    "padding": "8px",
    "border": "1px solid var(--color-slate-200)",
    "borderRadius": "10px",
    "background": "var(--color-surface)",
    "marginLeft": "6px"
  },
  ".tol-lessons.is-grid": {
    "gridTemplateColumns": "repeat(2,minmax(0,1fr))"
  },
  ".is-grid .tol-row": {
    "alignItems": "flex-start"
  },
  ".is-grid .tol-subject,.is-grid .tol-meta,.is-grid .tol-progress": {
    "flexBasis": "100%"
  },
  ".is-grid .tol-progress": {
    "border": "0",
    "padding": "0"
  },
  "@media (max-width:1150px)": {
    ".tol-overview": {
      "gridTemplateColumns": "1fr"
    },
    ".tol-intro": {
      "padding": "16px 24px"
    },
    ".tol-intro>svg": {
      "width": "130px"
    },
    ".tol-stats": {
      "gap": "12px"
    },
    ".tol-progress": {
      "minWidth": "260px"
    },
    ".tol-toolbar": {
      "flexWrap": "wrap"
    },
    ".tol-search": {
      "flexBasis": "100%"
    }
  },
  "@media (max-width:640px)": {
    ".tol-stats": {
      "gridTemplateColumns": "repeat(2,minmax(0,1fr))"
    },
    ".tol-intro>svg": {
      "width": "90px"
    },
    ".tol-intro": {
      "padding": "18px 12px"
    },
    ".tol-intro h2": {
      "fontSize": "16px"
    },
    ".tol-tabs": {
      "width": "100%"
    },
    ".tol-tabs button": {
      "padding": "8px",
      "fontSize": "11px",
      "flex": "1",
      "justifyContent": "center"
    },
    ".tol-tabs svg": {
      "display": "none"
    },
    ".tol-toolbar label": {
      "flex": "1"
    },
    ".tol-toolbar select": {
      "maxWidth": "150px",
      "width": "100%"
    },
    ".tol-row": {
      "padding": "18px",
      "gap": "18px"
    },
    ".tol-meta": {
      "flexBasis": "100%",
      "gap": "12px",
      "minWidth": "0"
    },
    ".tol-progress": {
      "border": "0",
      "padding": "0",
      "minWidth": "0",
      "flexBasis": "100%"
    },
    ".tol-lessons.is-grid": {
      "gridTemplateColumns": "1fr"
    },
    ".tol-footer": {
      "flexWrap": "wrap"
    },
    ".tol-stat": {
      "padding": "16px"
    },
    ".tol-subject": {
      "minWidth": "0"
    }
  }
} as const
