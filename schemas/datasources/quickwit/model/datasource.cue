package model

import "strings"

kind: "QuickwitDatasource"

// QuickwitDatasource supports two access modes:
// 1. Proxy Mode (Recommended): Requests proxied through Perses server
// 2. Direct Mode: Browser connects directly to Quickwit
spec: {
	// Direct URL - browser connects directly to Quickwit
	// Used when: user explicitly sets this OR no proxy config
	// Requires: CORS enabled on Quickwit, URL accessible from browser
	directUrl?: string & strings.MinRunes(1)

	// Proxy configuration - Perses server proxies requests
	// Used when: proxy is configured OR directUrl not set
	// Benefits: Backend auth, no CORS issues, more secure
	proxy?: {
		kind: "HTTPProxy"
		spec: {
			// Backend URL (e.g., http://quickwit-internal:7280)
			// Must be accessible from Perses server (can be internal)
			url: string & strings.MinRunes(1)

			// Custom headers for authentication, etc.
			headers?: {
				[string]: string
			}

			// Reference to Perses secret for sensitive values
			secret?: string
		}
	}

	// Default index pattern to use for queries
	defaultIndex?: string

	// Default time field name
	timeField?: string | *"timestamp"

	// TLS configuration
	tls?: {
		insecureSkipVerify?: bool | *false
		caCertificate?:      string
	}

	// Request timeout in seconds
	timeout?: int & >=1 & <=300 | *30
}
