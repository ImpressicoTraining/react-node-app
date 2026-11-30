{{/*
Return the chart name.
*/}}
{{- define "react-node-app.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{/*
Return the release name, optionally overridden.
*/}}
{{- define "react-node-app.fullname" -}}
{{- default .Release.Name .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{/*
Common resource labels.
*/}}
{{- define "react-node-app.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" }}
app.kubernetes.io/name: {{ include "react-node-app.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}

{{/*
Selector labels shared by each workload and its Service.
*/}}
{{- define "react-node-app.selectorLabels" -}}
app.kubernetes.io/name: {{ include "react-node-app.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}
