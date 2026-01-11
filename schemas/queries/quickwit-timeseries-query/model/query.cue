package model

import "strings"

kind: "QuickwitTimeSeriesQuery"

spec: {
	// Datasource reference
	datasource: {
		kind: "QuickwitDatasource"
		name: string & strings.MinRunes(1)
	}

	// Index pattern to query
	index: string & strings.MinRunes(1)

	// Time field for date histogram
	timeField?: string | *"timestamp"

	// Metric aggregation
	metric: {
		// Aggregation type
		type: "count" | "sum" | "avg" | "min" | "max" | "cardinality"

		// Field to aggregate (required for non-count metrics)
		field?: string

		// Label for the metric in the legend
		label?: string
	}

	// Grouping/split series by field
	groupBy?: {
		// Field to group by
		field: string & strings.MinRunes(1)

		// Maximum number of groups to return
		limit?: int & >=1 & <=100 | *10
	}

	// Base query to filter data
	query?: {
		[string]: _
	} | *{
		match_all: {}
	}

	// Additional filters
	filters?: [...{
		field:    string
		operator: "=" | "!=" | ">" | ">=" | "<" | "<=" | "contains" | "!contains"
		value:    string | number | bool
	}]

	// Interval for time buckets (auto, 1m, 5m, 1h, etc.)
	interval?: string | *"auto"
}
