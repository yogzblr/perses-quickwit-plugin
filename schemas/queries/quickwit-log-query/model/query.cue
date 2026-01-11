package model

import "strings"

kind: "QuickwitLogQuery"

spec: {
	// Datasource reference
	datasource: {
		kind: "QuickwitDatasource"
		name: string & strings.MinRunes(1)
	}

	// Index pattern to query
	index: string & strings.MinRunes(1)

	// Elasticsearch-compatible query DSL
	query?: {
		[string]: _
	} | *{
		match_all: {}
	}

	// Fields to retrieve (empty means all fields)
	fields?: [...string]

	// Time field to use for filtering
	timeField?: string | *"timestamp"

	// Maximum number of results to return
	size?: int & >=1 & <=10000 | *100

	// Sort order
	sort?: [...{
		[string]: "asc" | "desc" | {
			order: "asc" | "desc"
			...
		}
	}]

	// Filters to apply
	filters?: [...{
		field:    string
		operator: "=" | "!=" | ">" | ">=" | "<" | "<=" | "contains" | "!contains"
		value:    string | number | bool
	}]
}
